import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TimeoffRepository } from './timeoff.repository.js';
import { HcmIntegrationService } from '../hcm-integration/hcm-integration.service.js';
import { SyncService } from '../sync/sync.service.js';
import { AuditLogService } from '../audit-log/audit-log.service.js';
import { Balance } from '../balance/entities/balance.entity.js';
import { Timeoff } from './entities/timeoff.entity.js';
import { Approval } from '../approval/entities/approval.entity.js';

class TimeoffService {
  constructor(
    timeoffRepository,
    hcmIntegrationService,
    syncService,
    auditLogService,
    dataSource,
  ) {
    this.timeoffRepository = timeoffRepository;
    this.hcmIntegrationService = hcmIntegrationService;
    this.syncService = syncService;
    this.auditLogService = auditLogService;
    this.dataSource = dataSource;
    this.maxConcurrencyRetries = 3;
  }

  calculateRequestedDays(startDate, endDate) {
    const msPerDay = 24 * 60 * 60 * 1000;
    const diff = endDate.setHours(0, 0, 0, 0) - startDate.setHours(0, 0, 0, 0);
    return diff / msPerDay + 1;
  }

  validateDateRange(startDate, endDate) {
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      throw new BadRequestException('Invalid startDate or endDate');
    }
    if (startDate > endDate) {
      throw new BadRequestException('startDate cannot be after endDate');
    }
  }

  async getBalanceForEmployee(manager, employeeId) {
    return manager.getRepository(Balance).findOne({
      where: { employeeId },
      order: { createdAt: 'DESC' },
    });
  }

  async getPendingRequestedDays(manager, employeeId) {
    const raw = await manager
      .getRepository(Timeoff)
      .createQueryBuilder('timeoff')
      .select('COALESCE(SUM(timeoff.days_requested), 0)', 'total')
      .where('timeoff.employee_id = :employeeId', { employeeId })
      .andWhere('timeoff.status = :status', { status: 'PENDING' })
      .getRawOne();
    return Number(raw?.total || 0);
  }

  async touchBalanceVersion(manager, balance) {
    const updateResult = await manager
      .createQueryBuilder()
      .update(Balance)
      .set({ version: () => 'version + 1' })
      .where('id = :id', { id: balance.id })
      .andWhere('version = :version', { version: balance.version })
      .execute();

    if (!updateResult.affected) {
      throw new ConflictException('Balance was modified concurrently');
    }
  }

  async updateBalanceWithVersion(
    manager,
    balanceId,
    expectedVersion,
    partialUpdate,
  ) {
    const updateResult = await manager
      .createQueryBuilder()
      .update(Balance)
      .set({
        ...partialUpdate,
        version: () => 'version + 1',
      })
      .where('id = :id', { id: balanceId })
      .andWhere('version = :version', { version: expectedVersion })
      .execute();

    if (!updateResult.affected) {
      throw new ConflictException('Balance update conflict detected');
    }
  }

  isSqliteTransactionConflict(error) {
    const message = String(error?.message || '').toLowerCase();
    return (
      message.includes('cannot start a transaction within a transaction') ||
      message.includes('sqlite_busy') ||
      message.includes('database is locked')
    );
  }

  async create(createTimeoffDto, user) {
    const startDate = new Date(createTimeoffDto.startDate);
    const endDate = new Date(createTimeoffDto.endDate);
    this.validateDateRange(startDate, endDate);
    const daysRequested = this.calculateRequestedDays(startDate, endDate);
    if (daysRequested <= 0) {
      throw new BadRequestException('Requested days must be greater than 0');
    }

    const employeeId = user.userId;
    const managerId = createTimeoffDto.managerId || null;

    for (let attempt = 1; attempt <= this.maxConcurrencyRetries; attempt += 1) {
      try {
        return await this.dataSource.transaction(async (manager) => {
          const overlap = await manager
            .getRepository(Timeoff)
            .createQueryBuilder('timeoff')
            .where('timeoff.employee_id = :employeeId', { employeeId })
            .andWhere('timeoff.status IN (:...statuses)', {
              statuses: ['PENDING', 'APPROVED'],
            })
            .andWhere(
              '(timeoff.start_date <= :endDate AND timeoff.end_date >= :startDate)',
              { startDate, endDate },
            )
            .getOne();
          if (overlap) {
            throw new ConflictException(
              'Overlapping time-off request already exists',
            );
          }

          const balance = await this.getBalanceForEmployee(manager, employeeId);
          if (!balance) {
            throw new BadRequestException('No balance found for employee');
          }

          const pendingRequestedDays = await this.getPendingRequestedDays(
            manager,
            employeeId,
          );
          const availableDays =
            (balance.totalDays || 0) -
            (balance.usedDays || 0) -
            pendingRequestedDays;
          if (daysRequested > availableDays) {
            throw new BadRequestException('Insufficient available balance');
          }

          await this.hcmIntegrationService.validateTimeOffRequest({
            employeeId,
            startDate,
            endDate,
            daysRequested,
          });

          await this.touchBalanceVersion(manager, balance);

          const request = manager.getRepository(Timeoff).create({
            employeeId,
            managerId,
            startDate,
            endDate,
            daysRequested,
            reason: createTimeoffDto.reason,
            status: 'PENDING',
          });

          const createdRequest = await manager
            .getRepository(Timeoff)
            .save(request);
          await this.auditLogService.logEvent(
            'timeoff.request.created',
            employeeId,
            {
              requestId: createdRequest.id,
              startDate,
              endDate,
              daysRequested,
            },
          );
          return createdRequest;
        });
      } catch (error) {
        if (this.isSqliteTransactionConflict(error)) {
          throw new ConflictException(
            'Concurrent request conflict detected. Please retry.',
          );
        }
        const isConcurrencyConflict =
          error instanceof ConflictException &&
          String(error.message).toLowerCase().includes('concurrent');
        if (!isConcurrencyConflict || attempt === this.maxConcurrencyRetries) {
          throw error;
        }
      }
    }

    throw new ConflictException(
      'Unable to process request due to concurrency conflicts',
    );
  }

  findAll() {
    return this.timeoffRepository.findAll();
  }

  async findOne(id) {
    const request = await this.timeoffRepository.findById(id);
    if (!request) {
      throw new NotFoundException('Time off request not found');
    }
    return request;
  }

  async cancel(id, user) {
    const request = await this.timeoffRepository.findById(id);
    if (!request) {
      throw new NotFoundException('Time off request not found');
    }
    if (request.employeeId !== user.userId) {
      throw new ForbiddenException('You can only cancel your own request');
    }
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Only pending requests can be cancelled');
    }

    request.status = 'CANCELLED';
    const cancelled = await this.timeoffRepository.save(request);
    await this.auditLogService.logEvent(
      'timeoff.request.cancelled',
      user.userId,
      {
        requestId: cancelled.id,
      },
    );
    return cancelled;
  }

  async approve(id, user) {
    let deductPayload = null;
    try {
      const approvedRequest = await this.dataSource.transaction(
        async (manager) => {
          const request = await manager
            .getRepository(Timeoff)
            .findOne({ where: { id } });
          if (!request) {
            throw new NotFoundException('Time off request not found');
          }
          if (request.status !== 'PENDING') {
            throw new BadRequestException(
              'Only pending requests can be approved',
            );
          }

          const balance = await this.getBalanceForEmployee(
            manager,
            request.employeeId,
          );
          if (!balance) {
            throw new BadRequestException('No balance found for employee');
          }

          const availableDays =
            (balance.totalDays || 0) - (balance.usedDays || 0);
          if (request.daysRequested > availableDays) {
            throw new BadRequestException('Insufficient available balance');
          }

          deductPayload = {
            employeeId: request.employeeId,
            days: request.daysRequested,
            requestId: request.id,
          };
          await this.hcmIntegrationService.deductBalance(deductPayload);

          const nextUsedDays = (balance.usedDays || 0) + request.daysRequested;
          await this.updateBalanceWithVersion(
            manager,
            balance.id,
            balance.version,
            { usedDays: nextUsedDays },
          );

          request.status = 'APPROVED';
          request.managerId = user.userId;
          await manager.getRepository(Timeoff).save(request);

          const approval = manager.getRepository(Approval).create({
            timeoffId: request.id,
            approverId: user.userId,
            decision: 'APPROVED',
          });
          await manager.getRepository(Approval).save(approval);
          await this.auditLogService.logEvent(
            'timeoff.request.approved',
            user.userId,
            {
              requestId: request.id,
              employeeId: request.employeeId,
              daysRequested: request.daysRequested,
            },
          );

          return request;
        },
      );

      const realtimeSyncResult = await this.syncService.syncEmployeeBalance(
        approvedRequest.employeeId,
        'realtime-approval',
      );
      if (!realtimeSyncResult.success) {
        await this.auditLogService.logEvent('sync.failed', user.userId, {
          requestId: approvedRequest.id,
          syncJobId: realtimeSyncResult.syncJobId,
          error: realtimeSyncResult.error || realtimeSyncResult.reason,
        });
      }
      return {
        ...approvedRequest,
        sync: realtimeSyncResult,
      };
    } catch (error) {
      if (this.isSqliteTransactionConflict(error)) {
        throw new ConflictException(
          'Concurrent approval conflict detected. Please retry.',
        );
      }
      if (deductPayload) {
        await this.hcmIntegrationService.restoreBalance(deductPayload);
      }
      throw error;
    }
  }

  async reject(id, user) {
    try {
      return await this.dataSource.transaction(async (manager) => {
        const request = await manager
          .getRepository(Timeoff)
          .findOne({ where: { id } });
        if (!request) {
          throw new NotFoundException('Time off request not found');
        }
        if (request.status !== 'PENDING') {
          throw new BadRequestException(
            'Only pending requests can be rejected',
          );
        }

        request.status = 'REJECTED';
        request.managerId = user.userId;
        await manager.getRepository(Timeoff).save(request);

        const approval = manager.getRepository(Approval).create({
          timeoffId: request.id,
          approverId: user.userId,
          decision: 'REJECTED',
        });
        await manager.getRepository(Approval).save(approval);
        await this.auditLogService.logEvent(
          'timeoff.request.rejected',
          user.userId,
          {
            requestId: request.id,
            employeeId: request.employeeId,
          },
        );

        return request;
      });
    } catch (error) {
      if (this.isSqliteTransactionConflict(error)) {
        throw new ConflictException(
          'Concurrent rejection conflict detected. Please retry.',
        );
      }
      throw error;
    }
  }
}

Injectable()(TimeoffService);
Reflect.defineMetadata(
  'design:paramtypes',
  [
    TimeoffRepository,
    HcmIntegrationService,
    SyncService,
    AuditLogService,
    DataSource,
  ],
  TimeoffService,
);

export { TimeoffService };
