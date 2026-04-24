import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SyncRepository } from './sync.repository.js';
import { SyncDiscrepancy } from './entities/sync-discrepancy.entity.js';
import { Balance } from '../balance/entities/balance.entity.js';
import { HcmIntegrationService } from '../hcm-integration/hcm-integration.service.js';
import { AuditLogService } from '../audit-log/audit-log.service.js';

class SyncService {
  constructor(
    syncRepository,
    discrepancyRepository,
    balanceRepository,
    hcmIntegrationService,
    auditLogService,
    configService,
  ) {
    this.syncRepository = syncRepository;
    this.discrepancyRepository = discrepancyRepository;
    this.balanceRepository = balanceRepository;
    this.hcmIntegrationService = hcmIntegrationService;
    this.auditLogService = auditLogService;
    this.configService = configService;
    this.maxRetries = Number(this.configService.get('sync.maxRetries') || 3);
    this.retryDelayMs = Number(
      this.configService.get('sync.retryDelayMs') || 300,
    );
  }

  create(createSyncDto) {
    const syncJob = this.syncRepository.create(createSyncDto);
    return this.syncRepository.save(syncJob);
  }

  findAll() {
    return this.syncRepository.findAll();
  }

  async delay(ms) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  async withRetry(operation) {
    let attempt = 0;
    let lastError = null;
    while (attempt < this.maxRetries) {
      attempt += 1;
      try {
        const result = await operation(attempt);
        return { result, attempts: attempt };
      } catch (error) {
        lastError = error;
        if (attempt < this.maxRetries) {
          await this.delay(this.retryDelayMs);
        }
      }
    }
    throw Object.assign(lastError || new Error('Unknown sync error'), {
      attempts: this.maxRetries,
    });
  }

  async logSync(payload) {
    const syncJob = this.syncRepository.create(payload);
    return this.syncRepository.save(syncJob);
  }

  async syncEmployeeBalance(
    employeeId,
    triggerType = 'realtime-approval',
    options = {},
  ) {
    let attempts = 0;
    try {
      const { result: hcmBalance, attempts: retryAttempts } =
        await this.withRetry(() =>
          this.hcmIntegrationService.fetchBalance(employeeId),
        );
      attempts = retryAttempts;

      const localBalance = await this.balanceRepository.findOne({
        where: { employeeId },
        order: { createdAt: 'DESC' },
      });
      if (!localBalance) {
        const failed = await this.logSync({
          targetSystem: 'hcm',
          triggerType,
          employeeId,
          status: 'failed',
          attempts,
          statusCode: 404,
          errorMessage: 'Local balance not found',
          payload: JSON.stringify({ employeeId }),
        });
        return {
          success: false,
          reason: 'LOCAL_BALANCE_NOT_FOUND',
          syncJobId: failed.id,
        };
      }

      const localRemaining =
        (localBalance.totalDays || 0) - (localBalance.usedDays || 0);
      const hcmRemaining = Number(hcmBalance.remainingDays || 0);
      const difference = Number((hcmRemaining - localRemaining).toFixed(2));

      let discrepancy = null;
      let resolution = 'no-change';
      if (Math.abs(difference) > 0.001) {
        discrepancy = this.discrepancyRepository.create({
          employeeId,
          localRemainingDays: localRemaining,
          hcmRemainingDays: hcmRemaining,
          difference,
          resolution: options.dryRun
            ? 'logged-only-dry-run'
            : 'local-updated-from-hcm',
          status: 'resolved',
          details: JSON.stringify({ triggerType }),
        });
        discrepancy = await this.discrepancyRepository.save(discrepancy);
        await this.auditLogService.logEvent(
          'sync.discrepancy.detected',
          'system',
          {
            employeeId,
            localRemaining,
            hcmRemaining,
            difference,
            triggerType,
          },
        );

        if (!options.dryRun) {
          localBalance.usedDays = Number(
            (localBalance.totalDays - hcmRemaining).toFixed(2),
          );
          if (localBalance.usedDays < 0) {
            localBalance.usedDays = 0;
          }
          await this.balanceRepository.save(localBalance);
          resolution = 'local-balance-updated';
        }
      }

      const syncLog = await this.logSync({
        targetSystem: 'hcm',
        triggerType,
        employeeId,
        status: 'completed',
        attempts,
        statusCode: 200,
        payload: JSON.stringify({ employeeId, triggerType }),
        response: JSON.stringify({
          localRemaining,
          hcmRemaining,
          difference,
          resolution,
          discrepancyId: discrepancy?.id || null,
        }),
      });

      return {
        success: true,
        syncJobId: syncLog.id,
        discrepancyDetected: Boolean(discrepancy),
      };
    } catch (error) {
      const syncLog = await this.logSync({
        targetSystem: 'hcm',
        triggerType,
        employeeId,
        status: 'failed',
        attempts: error.attempts || attempts || this.maxRetries,
        statusCode: 500,
        errorMessage: error.message,
        payload: JSON.stringify({ employeeId, triggerType }),
      });
      await this.auditLogService.logEvent('sync.failed', 'system', {
        employeeId,
        triggerType,
        error: error.message,
        syncJobId: syncLog.id,
      });
      return { success: false, syncJobId: syncLog.id, error: error.message };
    }
  }

  async runBatchSync(batchDto) {
    await this.hcmIntegrationService.batchSync(batchDto);

    const balances =
      batchDto.employeeIds && batchDto.employeeIds.length > 0
        ? await this.balanceRepository.find({
            where: batchDto.employeeIds.map((employeeId) => ({ employeeId })),
          })
        : await this.balanceRepository.find();

    const uniqueEmployeeIds = [
      ...new Set(balances.map((balance) => balance.employeeId)),
    ];
    const results = [];
    for (const employeeId of uniqueEmployeeIds) {
      const result = await this.syncEmployeeBalance(employeeId, 'batch-sync');
      results.push({ employeeId, ...result });
    }

    return {
      success: true,
      processedCount: results.length,
      failedCount: results.filter((result) => !result.success).length,
      results,
    };
  }

  async runReconciliation(reconcileDto) {
    const balances =
      reconcileDto.employeeIds && reconcileDto.employeeIds.length > 0
        ? await this.balanceRepository.find({
            where: reconcileDto.employeeIds.map((employeeId) => ({
              employeeId,
            })),
          })
        : await this.balanceRepository.find();

    const uniqueEmployeeIds = [
      ...new Set(balances.map((balance) => balance.employeeId)),
    ];
    const results = [];
    for (const employeeId of uniqueEmployeeIds) {
      const result = await this.syncEmployeeBalance(
        employeeId,
        'reconciliation-job',
        {
          dryRun: reconcileDto.dryRun || false,
        },
      );
      results.push({ employeeId, ...result });
    }

    return {
      success: true,
      dryRun: reconcileDto.dryRun || false,
      processedCount: results.length,
      failedCount: results.filter((result) => !result.success).length,
      discrepancyCount: results.filter((result) => result.discrepancyDetected)
        .length,
      results,
    };
  }
}

InjectRepository(SyncDiscrepancy)(SyncService, undefined, 1);
InjectRepository(Balance)(SyncService, undefined, 2);
Injectable()(SyncService);
Reflect.defineMetadata(
  'design:paramtypes',
  [
    SyncRepository,
    Repository,
    Repository,
    HcmIntegrationService,
    AuditLogService,
    ConfigService,
  ],
  SyncService,
);

export { SyncService };
