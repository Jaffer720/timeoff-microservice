import {
  beforeAll,
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { Balance } from '../../src/modules/balance/entities/balance.entity.js';
import { Timeoff } from '../../src/modules/timeoff/entities/timeoff.entity.js';
import { Approval } from '../../src/modules/approval/entities/approval.entity.js';
import { Sync } from '../../src/modules/sync/entities/sync.entity.js';
import { SyncDiscrepancy } from '../../src/modules/sync/entities/sync-discrepancy.entity.js';
import { AuditLog } from '../../src/modules/audit-log/entities/audit-log.entity.js';
import { MockHcmBalance } from '../../src/modules/mock-hcm/entities/mock-hcm-balance.entity.js';
import { TimeoffService } from '../../src/modules/timeoff/timeoff.service.js';
import { TimeoffRepository } from '../../src/modules/timeoff/timeoff.repository.js';
import { SyncService } from '../../src/modules/sync/sync.service.js';
import { SyncRepository } from '../../src/modules/sync/sync.repository.js';
import { AuditLogService } from '../../src/modules/audit-log/audit-log.service.js';
import { AuditLogRepository } from '../../src/modules/audit-log/audit-log.repository.js';
import { MockHcmService } from '../../src/modules/mock-hcm/mock-hcm.service.js';
import { MockHcmRepository } from '../../src/modules/mock-hcm/mock-hcm.repository.js';
import { HcmIntegrationService } from '../../src/modules/hcm-integration/hcm-integration.service.js';

describe('Integration Workflows', () => {
  let dataSource;
  let balanceRepository;
  let timeoffEntityRepository;
  let syncDiscrepancyRepository;
  let mockHcmService;
  let syncService;
  let timeoffService;
  let hcmIntegrationDependency;

  const employeeId = 'emp-integration-1';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          synchronize: true,
          dropSchema: true,
          entities: [
            Balance,
            Timeoff,
            Approval,
            Sync,
            SyncDiscrepancy,
            AuditLog,
            MockHcmBalance,
          ],
        }),
        TypeOrmModule.forFeature([
          Balance,
          Timeoff,
          Approval,
          Sync,
          SyncDiscrepancy,
          AuditLog,
          MockHcmBalance,
        ]),
      ],
      providers: [
        TimeoffRepository,
        TimeoffService,
        SyncRepository,
        SyncService,
        AuditLogRepository,
        AuditLogService,
        MockHcmRepository,
        MockHcmService,
        {
          provide: ConfigService,
          useValue: {
            get: (key) => {
              const map = {
                'sync.maxRetries': 2,
                'sync.retryDelayMs': 1,
                'mockHcm.failureRate': 0,
              };
              return map[key];
            },
          },
        },
        {
          provide: HcmIntegrationService,
          useValue: {
            validateTimeOffRequest: jest
              .fn()
              .mockResolvedValue({ isValid: true }),
            deductBalance: jest.fn().mockResolvedValue({ success: true }),
            restoreBalance: jest.fn().mockResolvedValue({ success: true }),
            fetchBalance: jest.fn(),
            batchSync: jest.fn().mockResolvedValue({ success: true }),
          },
        },
      ],
    }).compile();

    dataSource = moduleRef.get(DataSource);
    balanceRepository = moduleRef.get(getRepositoryToken(Balance));
    timeoffEntityRepository = moduleRef.get(getRepositoryToken(Timeoff));
    syncDiscrepancyRepository = moduleRef.get(
      getRepositoryToken(SyncDiscrepancy),
    );
    mockHcmService = moduleRef.get(MockHcmService);
    syncService = moduleRef.get(SyncService);
    timeoffService = moduleRef.get(TimeoffService);
    hcmIntegrationDependency = moduleRef.get(HcmIntegrationService);
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  beforeEach(async () => {
    await dataSource.synchronize(true);
    jest.spyOn(mockHcmService, 'shouldFail').mockReturnValue(false);
    hcmIntegrationDependency.fetchBalance.mockReset();
    hcmIntegrationDependency.fetchBalance.mockResolvedValue({
      remainingDays: 10,
    });
    hcmIntegrationDependency.batchSync.mockReset();
    hcmIntegrationDependency.batchSync.mockResolvedValue({ success: true });
  });

  it('database operations: persists and reads balances', async () => {
    await balanceRepository.save(
      balanceRepository.create({
        employeeId,
        leaveType: 'annual',
        totalDays: 12,
        usedDays: 2,
      }),
    );

    const stored = await balanceRepository.findOne({ where: { employeeId } });
    expect(stored).toBeTruthy();
    expect(stored.totalDays).toBe(12);
    expect(stored.usedDays).toBe(2);
  });

  it('HCM integration: validates and deducts in mock module', async () => {
    const validation = await mockHcmService.validate({
      employeeId,
      days: 3,
    });
    expect(validation.isValid).toBe(true);

    const deductResult = await mockHcmService.deduct({
      employeeId,
      days: 3,
      requestId: 'r-hcm-1',
    });
    expect(deductResult.success).toBe(true);

    const balance = await mockHcmService.getBalance(employeeId);
    expect(balance.remainingDays).toBe(17);
  });

  it('sync reconciliation: resolves discrepancy and updates local DB', async () => {
    await balanceRepository.save(
      balanceRepository.create({
        employeeId,
        leaveType: 'annual',
        totalDays: 20,
        usedDays: 2,
      }),
    );

    hcmIntegrationDependency.fetchBalance.mockResolvedValue({
      remainingDays: 10,
    });

    const result = await syncService.runReconciliation({
      employeeIds: [employeeId],
      dryRun: false,
    });

    expect(result.success).toBe(true);
    expect(result.discrepancyCount).toBe(1);

    const updated = await balanceRepository.findOne({ where: { employeeId } });
    expect(updated.usedDays).toBe(10);

    const discrepancy = await syncDiscrepancyRepository.findOne({
      where: { employeeId },
    });
    expect(discrepancy).toBeTruthy();
  });

  it('approval flow: approves valid request and rejects over-limit request', async () => {
    await balanceRepository.save(
      balanceRepository.create({
        employeeId,
        leaveType: 'annual',
        totalDays: 10,
        usedDays: 0,
      }),
    );

    const requestA = await timeoffEntityRepository.save(
      timeoffEntityRepository.create({
        employeeId,
        managerId: null,
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-07'),
        daysRequested: 7,
        reason: 'Vacation',
        status: 'PENDING',
      }),
    );

    hcmIntegrationDependency.fetchBalance.mockResolvedValue({
      remainingDays: 3,
    });
    const approved = await timeoffService.approve(requestA.id, {
      userId: 'manager-1',
    });
    expect(approved.status).toBe('APPROVED');

    const requestB = await timeoffEntityRepository.save(
      timeoffEntityRepository.create({
        employeeId,
        managerId: null,
        startDate: new Date('2026-08-01'),
        endDate: new Date('2026-08-06'),
        daysRequested: 6,
        reason: 'Second leave',
        status: 'PENDING',
      }),
    );

    await expect(
      timeoffService.approve(requestB.id, { userId: 'manager-1' }),
    ).rejects.toThrow(BadRequestException);
  });
});
