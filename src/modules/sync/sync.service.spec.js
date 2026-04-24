import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { SyncService } from './sync.service.js';

describe('SyncService', () => {
  let service;
  let syncRepository;
  let discrepancyRepository;
  let balanceRepository;
  let hcmIntegrationService;
  let auditLogService;
  let configService;

  beforeEach(() => {
    syncRepository = {
      create: jest.fn((payload) => payload),
      save: jest.fn(async (payload) => ({ id: 'sync1', ...payload })),
      findAll: jest.fn(),
    };
    discrepancyRepository = {
      create: jest.fn((payload) => payload),
      save: jest.fn(async (payload) => ({ id: 'disc1', ...payload })),
    };
    balanceRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      save: jest.fn(),
    };
    hcmIntegrationService = {
      fetchBalance: jest.fn(),
      batchSync: jest.fn(),
    };
    auditLogService = {
      logEvent: jest.fn(),
    };
    configService = {
      get: jest.fn((key) => {
        if (key === 'sync.maxRetries') return 2;
        if (key === 'sync.retryDelayMs') return 1;
        return null;
      }),
    };

    service = new SyncService(
      syncRepository,
      discrepancyRepository,
      balanceRepository,
      hcmIntegrationService,
      auditLogService,
      configService,
    );
  });

  it('retries failed operations and eventually succeeds', async () => {
    const op = jest
      .fn()
      .mockRejectedValueOnce(new Error('first fail'))
      .mockResolvedValueOnce({ ok: true });

    const result = await service.withRetry(op);
    expect(result.attempts).toBe(2);
    expect(result.result.ok).toBe(true);
  });

  it('sync logic logs discrepancy and updates local balance', async () => {
    hcmIntegrationService.fetchBalance.mockResolvedValue({ remainingDays: 4 });
    balanceRepository.findOne.mockResolvedValue({
      id: 'b1',
      employeeId: 'e1',
      totalDays: 10,
      usedDays: 2,
    });

    const result = await service.syncEmployeeBalance('e1', 'batch-sync');

    expect(result.success).toBe(true);
    expect(discrepancyRepository.save).toHaveBeenCalled();
    expect(balanceRepository.save).toHaveBeenCalled();
  });

  it('handles failed sync and stores failed state', async () => {
    hcmIntegrationService.fetchBalance.mockRejectedValue(new Error('hcm down'));
    const result = await service.syncEmployeeBalance('e1', 'batch-sync');

    expect(result.success).toBe(false);
    expect(syncRepository.save).toHaveBeenCalled();
    expect(auditLogService.logEvent).toHaveBeenCalledWith(
      'sync.failed',
      'system',
      expect.any(Object),
    );
  });
});
