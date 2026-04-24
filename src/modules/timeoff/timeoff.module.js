import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Timeoff } from './entities/timeoff.entity.js';
import { TimeoffController } from './timeoff.controller.js';
import { TimeoffRepository } from './timeoff.repository.js';
import { TimeoffService } from './timeoff.service.js';
import { Balance } from '../balance/entities/balance.entity.js';
import { Approval } from '../approval/entities/approval.entity.js';
import { HcmIntegrationModule } from '../hcm-integration/hcm-integration.module.js';
import { SyncModule } from '../sync/sync.module.js';
import { AuditLogModule } from '../audit-log/audit-log.module.js';

class TimeOffModule {}

Module({
  imports: [
    TypeOrmModule.forFeature([Timeoff, Balance, Approval]),
    HcmIntegrationModule,
    SyncModule,
    AuditLogModule,
  ],
  controllers: [TimeoffController],
  providers: [TimeoffRepository, TimeoffService],
  exports: [TimeoffRepository, TimeoffService, TypeOrmModule],
})(TimeOffModule);

export { TimeOffModule };
