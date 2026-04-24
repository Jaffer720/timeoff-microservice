import 'dotenv/config';
import 'reflect-metadata';
import bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';
import { User } from '../src/database/entities/user.entity.js';
import { Employee as TrdEmployee } from '../src/database/entities/employee.entity.js';
import { Balance as TrdBalance } from '../src/database/entities/balance.entity.js';
import { TimeOffRequest } from '../src/database/entities/timeoff-request.entity.js';
import { Employee } from '../src/modules/employee/entities/employee.entity.js';
import { Balance } from '../src/modules/balance/entities/balance.entity.js';
import { Timeoff } from '../src/modules/timeoff/entities/timeoff.entity.js';
import { Approval } from '../src/modules/approval/entities/approval.entity.js';
import { HcmIntegration } from '../src/modules/hcm-integration/entities/hcm-integration.entity.js';
import { Sync } from '../src/modules/sync/entities/sync.entity.js';
import { SyncDiscrepancy } from '../src/modules/sync/entities/sync-discrepancy.entity.js';
import { AuditLog } from '../src/modules/audit-log/entities/audit-log.entity.js';
import { MockHcmBalance } from '../src/modules/mock-hcm/entities/mock-hcm-balance.entity.js';

const seedDataSource = new DataSource({
  type: 'sqlite',
  database: process.env.DB_PATH || './data/timeoff.db',
  synchronize: true,
  entities: [
    User,
    TrdEmployee,
    TrdBalance,
    TimeOffRequest,
    Employee,
    Balance,
    Timeoff,
    Approval,
    HcmIntegration,
    Sync,
    SyncDiscrepancy,
    AuditLog,
    MockHcmBalance,
  ],
});

async function seed() {
  await seedDataSource.initialize();
  const queryRunner = seedDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const userRepo = seedDataSource.getRepository(User);
    const employeeRepo = seedDataSource.getRepository(Employee);
    const balanceRepo = seedDataSource.getRepository(Balance);
    const timeoffRepo = seedDataSource.getRepository(Timeoff);
    const approvalRepo = seedDataSource.getRepository(Approval);
    const hcmRepo = seedDataSource.getRepository(HcmIntegration);
    const syncRepo = seedDataSource.getRepository(Sync);
    const discrepancyRepo = seedDataSource.getRepository(SyncDiscrepancy);
    const auditRepo = seedDataSource.getRepository(AuditLog);
    const mockHcmRepo = seedDataSource.getRepository(MockHcmBalance);

    await approvalRepo.clear();
    await timeoffRepo.clear();
    await discrepancyRepo.clear();
    await syncRepo.clear();
    await auditRepo.clear();
    await balanceRepo.clear();
    await employeeRepo.clear();
    await mockHcmRepo.clear();
    await hcmRepo.clear();
    await userRepo.clear();

    const defaultPassword = 'StrongPass123!';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const adminUser = await userRepo.save(
      userRepo.create({
        id: randomUUID(),
        name: 'System Admin',
        email: 'admin@company.com',
        passwordHash,
        role: 'ADMIN',
      }),
    );

    const managerUser = await userRepo.save(
      userRepo.create({
        id: randomUUID(),
        name: 'Line Manager',
        email: 'manager@company.com',
        passwordHash,
        role: 'MANAGER',
      }),
    );

    const employeeUser = await userRepo.save(
      userRepo.create({
        id: randomUUID(),
        name: 'Test Employee',
        email: 'employee@company.com',
        passwordHash,
        role: 'EMPLOYEE',
      }),
    );

    await employeeRepo.save([
      employeeRepo.create({
        id: randomUUID(),
        firstName: 'Test',
        lastName: 'Employee',
        email: 'employee.record@company.com',
        role: 'employee',
        passwordHash,
        isActive: true,
      }),
      employeeRepo.create({
        id: randomUUID(),
        firstName: 'Line',
        lastName: 'Manager',
        email: 'manager.record@company.com',
        role: 'manager',
        passwordHash,
        isActive: true,
      }),
    ]);

    await balanceRepo.save([
      balanceRepo.create({
        id: randomUUID(),
        employeeId: employeeUser.id,
        leaveType: 'annual',
        totalDays: 20,
        usedDays: 5,
      }),
      balanceRepo.create({
        id: randomUUID(),
        employeeId: employeeUser.id,
        leaveType: 'sick',
        totalDays: 10,
        usedDays: 2,
      }),
    ]);

    const pendingRequest = await timeoffRepo.save(
      timeoffRepo.create({
        id: randomUUID(),
        employeeId: employeeUser.id,
        managerId: managerUser.id,
        startDate: new Date('2026-06-10'),
        endDate: new Date('2026-06-12'),
        daysRequested: 3,
        reason: 'Family event',
        status: 'PENDING',
      }),
    );

    const approvedRequest = await timeoffRepo.save(
      timeoffRepo.create({
        id: randomUUID(),
        employeeId: employeeUser.id,
        managerId: managerUser.id,
        startDate: new Date('2026-05-01'),
        endDate: new Date('2026-05-03'),
        daysRequested: 3,
        reason: 'Vacation',
        status: 'APPROVED',
      }),
    );

    const rejectedRequest = await timeoffRepo.save(
      timeoffRepo.create({
        id: randomUUID(),
        employeeId: employeeUser.id,
        managerId: managerUser.id,
        startDate: new Date('2026-07-15'),
        endDate: new Date('2026-07-16'),
        daysRequested: 2,
        reason: 'Conference',
        status: 'REJECTED',
      }),
    );

    await approvalRepo.save([
      approvalRepo.create({
        id: randomUUID(),
        timeoffId: approvedRequest.id,
        approverId: managerUser.id,
        decision: 'APPROVED',
      }),
      approvalRepo.create({
        id: randomUUID(),
        timeoffId: rejectedRequest.id,
        approverId: managerUser.id,
        decision: 'REJECTED',
      }),
    ]);

    await hcmRepo.save(
      hcmRepo.create({
        id: randomUUID(),
        provider: 'mock-hcm',
        endpoint: `http://localhost:${process.env.PORT || 3000}/api/v1/mock-hcm`,
        status: 'active',
      }),
    );

    const syncJob = await syncRepo.save(
      syncRepo.create({
        id: randomUUID(),
        targetSystem: 'hcm',
        triggerType: 'seed-batch',
        employeeId: employeeUser.id,
        status: 'completed',
        attempts: 1,
        statusCode: 200,
        payload: JSON.stringify({ employeeId: employeeUser.id }),
        response: JSON.stringify({ synced: true }),
      }),
    );

    await discrepancyRepo.save(
      discrepancyRepo.create({
        id: randomUUID(),
        syncJobId: syncJob.id,
        employeeId: employeeUser.id,
        localRemainingDays: 15,
        hcmRemainingDays: 14,
        difference: -1,
        resolution: 'local-balance-updated',
        status: 'resolved',
        details: JSON.stringify({ reason: 'seed sample discrepancy' }),
      }),
    );

    await mockHcmRepo.save(
      mockHcmRepo.create({
        id: randomUUID(),
        employeeId: employeeUser.id,
        availableDays: 20,
        usedDays: 6,
      }),
    );

    await auditRepo.save([
      auditRepo.create({
        id: randomUUID(),
        action: 'auth.login.success',
        actorId: adminUser.id,
        details: JSON.stringify({ email: adminUser.email }),
      }),
      auditRepo.create({
        id: randomUUID(),
        action: 'timeoff.request.created',
        actorId: employeeUser.id,
        details: JSON.stringify({ requestId: pendingRequest.id }),
      }),
      auditRepo.create({
        id: randomUUID(),
        action: 'timeoff.request.approved',
        actorId: managerUser.id,
        details: JSON.stringify({ requestId: approvedRequest.id }),
      }),
      auditRepo.create({
        id: randomUUID(),
        action: 'sync.discrepancy.detected',
        actorId: 'system',
        details: JSON.stringify({ employeeId: employeeUser.id }),
      }),
    ]);

    await queryRunner.commitTransaction();

    console.log('Seed completed successfully.');
    console.log('Test users:');
    console.log(`- admin@company.com / ${defaultPassword}`);
    console.log(`- manager@company.com / ${defaultPassword}`);
    console.log(`- employee@company.com / ${defaultPassword}`);
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await queryRunner.release();
    await seedDataSource.destroy();
  }
}

seed();
