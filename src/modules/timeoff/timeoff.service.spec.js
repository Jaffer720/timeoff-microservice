import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import {
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { TimeoffService } from './timeoff.service.js';

describe('TimeoffService', () => {
  let service;
  let timeoffRepository;
  let hcmIntegrationService;
  let syncService;
  let auditLogService;
  let dataSource;

  beforeEach(() => {
    timeoffRepository = {
      findById: jest.fn(),
      save: jest.fn(),
    };
    hcmIntegrationService = {
      validateTimeOffRequest: jest.fn(),
      deductBalance: jest.fn(),
      restoreBalance: jest.fn(),
    };
    syncService = { syncEmployeeBalance: jest.fn() };
    auditLogService = { logEvent: jest.fn() };
    dataSource = { transaction: jest.fn() };

    service = new TimeoffService(
      timeoffRepository,
      hcmIntegrationService,
      syncService,
      auditLogService,
      dataSource,
    );
  });

  it('calculates requested days inclusively (balance calculations)', () => {
    const days = service.calculateRequestedDays(
      new Date('2026-05-01'),
      new Date('2026-05-03'),
    );
    expect(days).toBe(3);
  });

  it('validates leave dates and throws when startDate > endDate', () => {
    expect(() =>
      service.validateDateRange(new Date('2026-05-05'), new Date('2026-05-01')),
    ).toThrow(BadRequestException);
  });

  it('cancellation logic forbids cancelling someone else request', async () => {
    timeoffRepository.findById.mockResolvedValue({
      id: 'req1',
      employeeId: 'emp1',
      status: 'PENDING',
    });
    await expect(service.cancel('req1', { userId: 'emp2' })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('approval logic updates request and triggers sync', async () => {
    const request = {
      id: 'r1',
      employeeId: 'emp1',
      daysRequested: 2,
      status: 'PENDING',
    };
    const balance = { id: 'b1', totalDays: 10, usedDays: 1, version: 1 };

    const timeoffRepoInTx = {
      findOne: jest.fn().mockResolvedValue(request),
      save: jest.fn().mockResolvedValue(request),
    };
    const balanceRepoInTx = {
      findOne: jest.fn().mockResolvedValue(balance),
      save: jest.fn(),
    };
    const approvalRepoInTx = {
      create: jest.fn((p) => p),
      save: jest.fn(),
    };

    const queryBuilder = {
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      execute: jest.fn().mockResolvedValue({ affected: 1 }),
    };

    const manager = {
      getRepository: jest.fn((entity) => {
        const name = entity?.name;
        if (name === 'Timeoff') return timeoffRepoInTx;
        if (name === 'Balance') return balanceRepoInTx;
        return approvalRepoInTx;
      }),
      createQueryBuilder: jest.fn(() => queryBuilder),
    };

    dataSource.transaction.mockImplementation(async (fn) => fn(manager));
    syncService.syncEmployeeBalance.mockResolvedValue({ success: true });

    const result = await service.approve('r1', { userId: 'manager1' });

    expect(result.status).toBe('APPROVED');
    expect(syncService.syncEmployeeBalance).toHaveBeenCalledWith(
      'emp1',
      'realtime-approval',
    );
  });

  it('throws conflict on optimistic lock mismatch', async () => {
    const manager = {
      createQueryBuilder: jest.fn(() => ({
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 0 }),
      })),
    };

    await expect(
      service.updateBalanceWithVersion(manager, 'b1', 1, { usedDays: 5 }),
    ).rejects.toThrow(ConflictException);
  });
});
