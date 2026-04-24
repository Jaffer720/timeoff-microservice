import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { Reflector } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AppModule } from '../../src/app.module.js';
import { HcmIntegration } from '../../src/modules/hcm-integration/entities/hcm-integration.entity.js';
import { Timeoff } from '../../src/modules/timeoff/entities/timeoff.entity.js';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter.js';
import { JwtAuthGuard } from '../../src/common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../src/common/guards/roles.guard.js';
import { cookieAuthMiddlewareFactory } from '../../src/common/middleware/auth-cookie.middleware.js';

function decodeUserId(token) {
  const payload = JSON.parse(
    Buffer.from(token.split('.')[1], 'base64url').toString('utf-8'),
  );
  return payload.sub;
}

describe('Time-Off E2E Workflow', () => {
  let app;
  let httpServer;
  let dataSource;
  let baseUrl;

  let adminToken;
  let managerToken;
  let employeeToken;
  let adminCookies;
  let managerCookies;
  let employeeCookies;
  let employeeUserId;
  let managerUserId;

  async function topUpLocalBalance(totalDays = 40) {
    const response = await request(httpServer)
      .post('/api/v1/balances')
      .set('Cookie', adminCookies)
      .send({
        employeeId: employeeUserId,
        locationId: 'loc-1',
        leaveType: 'annual',
        totalDays,
        usedDays: 0,
      });
    expect(response.status).toBe(201);
  }

  beforeAll(async () => {
    process.env.DB_PATH = ':memory:';
    process.env.DB_SYNCHRONIZE = 'true';
    process.env.MOCK_HCM_FAILURE_RATE = '0';
    process.env.SYNC_MAX_RETRIES = '2';
    process.env.SYNC_RETRY_DELAY_MS = '1';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    const reflector = app.get(Reflector);
    const jwtService = app.get(JwtService);
    const configService = app.get(ConfigService);
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.use(cookieAuthMiddlewareFactory(jwtService, configService));
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalGuards(new JwtAuthGuard(reflector), new RolesGuard(reflector));
    await app.init();
    await app.listen(0);
    httpServer = app.getHttpServer();
    dataSource = app.get(DataSource);
    baseUrl = (await app.getUrl()).replace('[::1]', '127.0.0.1');
  });

  afterAll(async () => {
    await app.close();
  });

  it('1) register user', async () => {
    const adminRegister = await request(httpServer)
      .post('/api/v1/auth/register')
      .send({
        name: 'Admin User',
        email: 'admin.e2e@company.com',
        password: 'StrongPass123!',
        role: 'ADMIN',
      });
    expect(adminRegister.status).toBe(201);

    const managerRegister = await request(httpServer)
      .post('/api/v1/auth/register')
      .send({
        name: 'Manager User',
        email: 'manager.e2e@company.com',
        password: 'StrongPass123!',
        role: 'MANAGER',
      });
    expect(managerRegister.status).toBe(201);

    const employeeRegister = await request(httpServer)
      .post('/api/v1/auth/register')
      .send({
        name: 'Employee User',
        email: 'employee.e2e@company.com',
        password: 'StrongPass123!',
        role: 'EMPLOYEE',
      });
    expect(employeeRegister.status).toBe(201);
  });

  it('2) login', async () => {
    const adminLogin = await request(httpServer)
      .post('/api/v1/auth/login')
      .send({
        email: 'admin.e2e@company.com',
        password: 'StrongPass123!',
      });
    expect(adminLogin.status).toBe(201);
    adminToken = adminLogin.body.accessToken;
    adminCookies = adminLogin.headers['set-cookie'];

    const managerLogin = await request(httpServer)
      .post('/api/v1/auth/login')
      .send({
        email: 'manager.e2e@company.com',
        password: 'StrongPass123!',
      });
    expect(managerLogin.status).toBe(201);
    managerToken = managerLogin.body.accessToken;
    managerCookies = managerLogin.headers['set-cookie'];
    managerUserId = decodeUserId(managerToken);

    const employeeLogin = await request(httpServer)
      .post('/api/v1/auth/login')
      .send({
        email: 'employee.e2e@company.com',
        password: 'StrongPass123!',
      });
    expect(employeeLogin.status).toBe(201);
    employeeToken = employeeLogin.body.accessToken;
    employeeCookies = employeeLogin.headers['set-cookie'];
    employeeUserId = decodeUserId(employeeToken);
  });

  it('3) create employee', async () => {
    const response = await request(httpServer)
      .post('/api/v1/employees')
      .set('Cookie', adminCookies)
      .send({
        userId: employeeUserId,
        locationId: 'loc-1',
        department: 'Engineering',
        joiningDate: '2026-01-01T00:00:00.000Z',
        firstName: 'E2E',
        lastName: 'Employee',
        email: 'employee.record@company.com',
        password: 'StrongPass123!',
        role: 'employee',
      });

    expect(response.status).toBe(201);
  });

  it('4) check balance', async () => {
    const createBalance = await request(httpServer)
      .post('/api/v1/balances')
      .set('Cookie', adminCookies)
      .send({
        employeeId: employeeUserId,
        locationId: 'loc-1',
        leaveType: 'annual',
        totalDays: 10,
        usedDays: 0,
      });
    expect(createBalance.status).toBe(201);

    const getBalances = await request(httpServer)
      .get('/api/v1/balances')
      .set('Cookie', employeeCookies);
    expect(getBalances.status).toBe(200);
    expect(Array.isArray(getBalances.body)).toBe(true);
  });

  it('configures HCM integration record for admin management', async () => {
    const response = await request(httpServer)
      .post('/api/v1/hcm-integrations')
      .set('Cookie', adminCookies)
      .send({
        provider: 'mock-hcm',
        endpoint: `${baseUrl}/api/v1/mock-hcm`,
        status: 'inactive',
      });

    expect(response.status).toBe(201);
  });

  it('5) submit leave request', async () => {
    const response = await request(httpServer)
      .post('/api/v1/timeoff/request')
      .set('Cookie', employeeCookies)
      .send({
        startDate: '2026-09-01',
        endDate: '2026-09-03',
        reason: 'Vacation',
        managerId: managerUserId,
      });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('PENDING');
  });

  it('6) approve leave request', async () => {
    const createRequest = await request(httpServer)
      .post('/api/v1/timeoff/request')
      .set('Cookie', employeeCookies)
      .send({
        startDate: '2026-10-01',
        endDate: '2026-10-02',
        reason: 'Family event',
        managerId: managerUserId,
      });
    expect(createRequest.status).toBe(201);

    const approve = await request(httpServer)
      .patch(`/api/v1/timeoff/${createRequest.body.id}/approve`)
      .set('Cookie', managerCookies);

    expect(approve.status).toBe(200);
    expect(approve.body.status).toBe('APPROVED');
  });

  it('7) reject leave request', async () => {
    await topUpLocalBalance(40);
    const timeoffRepo = dataSource.getRepository(Timeoff);
    const seeded = await timeoffRepo.save(
      timeoffRepo.create({
        employeeId: employeeUserId,
        managerId: null,
        startDate: new Date('2026-11-01'),
        endDate: new Date('2026-11-02'),
        daysRequested: 2,
        reason: 'Personal',
        status: 'PENDING',
      }),
    );

    const reject = await request(httpServer)
      .patch(`/api/v1/timeoff/${seeded.id}/reject`)
      .set('Cookie', managerCookies);

    expect(reject.status).toBe(200);
    expect(reject.body.status).toBe('REJECTED');
  });

  it('8) cancel request', async () => {
    await topUpLocalBalance(40);
    const timeoffRepo = dataSource.getRepository(Timeoff);
    const seeded = await timeoffRepo.save(
      timeoffRepo.create({
        employeeId: employeeUserId,
        managerId: null,
        startDate: new Date('2026-12-01'),
        endDate: new Date('2026-12-02'),
        daysRequested: 2,
        reason: 'Reschedule',
        status: 'PENDING',
      }),
    );

    const cancel = await request(httpServer)
      .patch(`/api/v1/timeoff/${seeded.id}/cancel`)
      .set('Cookie', employeeCookies);

    expect(cancel.status).toBe(200);
    expect(cancel.body.status).toBe('CANCELLED');
  });

  it('9) batch sync', async () => {
    const response = await request(httpServer)
      .post('/api/v1/sync-jobs/batch')
      .set('Cookie', adminCookies)
      .send({
        employeeIds: [employeeUserId],
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
  });

  it('10) external HCM balance update', async () => {
    const response = await request(httpServer)
      .post('/api/v1/mock-hcm/external-adjustment')
      .send({
        employeeId: employeeUserId,
        deltaDays: 1,
        reason: 'Manual correction',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
  });

  it('11) concurrent request simulation', async () => {
    await topUpLocalBalance(10);
    await request(httpServer)
      .post('/api/v1/mock-hcm/external-adjustment')
      .send({
        employeeId: employeeUserId,
        deltaDays: 20,
        reason: 'Top up for concurrency test',
      });

    const reqA = request(httpServer)
      .post('/api/v1/timeoff/request')
      .set('Cookie', employeeCookies)
      .send({
        startDate: '2027-01-10',
        endDate: '2027-01-16',
        reason: 'Request A',
        managerId: managerUserId,
      });

    const reqB = request(httpServer)
      .post('/api/v1/timeoff/request')
      .set('Cookie', employeeCookies)
      .send({
        startDate: '2027-02-01',
        endDate: '2027-02-06',
        reason: 'Request B',
        managerId: managerUserId,
      });

    const [resA, resB] = await Promise.all([reqA, reqB]);
    const statuses = [resA.status, resB.status];
    const successCount = statuses.filter((status) => status === 201).length;
    const failCount = statuses.filter((status) => status >= 400).length;

    expect(successCount).toBeLessThanOrEqual(1);
    expect(failCount).toBeGreaterThanOrEqual(1);
  });

  it('12) HCM downtime scenario', async () => {
    const downtimeRegister = await request(httpServer)
      .post('/api/v1/auth/register')
      .send({
        name: 'Downtime Employee',
        email: 'downtime.e2e@company.com',
        password: 'StrongPass123!',
        role: 'EMPLOYEE',
      });
    expect(downtimeRegister.status).toBe(201);

    const downtimeLogin = await request(httpServer)
      .post('/api/v1/auth/login')
      .send({
        email: 'downtime.e2e@company.com',
        password: 'StrongPass123!',
      });
    expect(downtimeLogin.status).toBe(201);
    const downtimeToken = downtimeLogin.body.accessToken;
    const downtimeCookies = downtimeLogin.headers['set-cookie'];
    const downtimeUserId = decodeUserId(downtimeToken);

    const downtimeBalance = await request(httpServer)
      .post('/api/v1/balances')
      .set('Cookie', adminCookies)
      .send({
        employeeId: downtimeUserId,
        locationId: 'loc-1',
        leaveType: 'annual',
        totalDays: 10,
        usedDays: 0,
      });
    expect(downtimeBalance.status).toBe(201);

    const hcmRepo = dataSource.getRepository(HcmIntegration);
    await hcmRepo
      .createQueryBuilder()
      .update(HcmIntegration)
      .set({ status: 'inactive' })
      .execute();
    await hcmRepo.save(
      hcmRepo.create({
        provider: 'mock-hcm-down',
        endpoint: 'http://127.0.0.1:65530/api/v1/mock-hcm',
        status: 'active',
      }),
    );

    const response = await request(httpServer)
      .post('/api/v1/timeoff/request')
      .set('Cookie', downtimeCookies)
      .send({
        startDate: '2027-03-01',
        endDate: '2027-03-02',
        reason: 'Downtime test',
        managerId: managerUserId,
      });

    expect(response.status).toBe(502);
  });
});
