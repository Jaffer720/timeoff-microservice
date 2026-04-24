import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { EmployeeModule } from './modules/employee/employee.module.js';
import { BalanceModule } from './modules/balance/balance.module.js';
import { TimeOffModule } from './modules/timeoff/timeoff.module.js';
import { ApprovalModule } from './modules/approval/approval.module.js';
import { HcmIntegrationModule } from './modules/hcm-integration/hcm-integration.module.js';
import { MockHcmModule } from './modules/mock-hcm/mock-hcm.module.js';
import { SyncModule } from './modules/sync/sync.module.js';
import { AuditLogModule } from './modules/audit-log/audit-log.module.js';

class AppModule {}

Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService) => ({
        type: 'sqlite',
        database: configService.get('database.path'),
        autoLoadEntities: true,
        synchronize: configService.get('database.synchronize'),
      }),
    }),
    AuthModule,
    EmployeeModule,
    BalanceModule,
    TimeOffModule,
    ApprovalModule,
    HcmIntegrationModule,
    MockHcmModule,
    SyncModule,
    AuditLogModule,
  ],
})(AppModule);

export { AppModule };
