import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sync } from './entities/sync.entity.js';
import { SyncDiscrepancy } from './entities/sync-discrepancy.entity.js';
import { Balance } from '../balance/entities/balance.entity.js';
import { SyncController } from './sync.controller.js';
import { SyncRepository } from './sync.repository.js';
import { SyncService } from './sync.service.js';
import { HcmIntegrationModule } from '../hcm-integration/hcm-integration.module.js';
import { AuditLogModule } from '../audit-log/audit-log.module.js';

class SyncModule {}

Module({
  imports: [
    TypeOrmModule.forFeature([Sync, SyncDiscrepancy, Balance]),
    HcmIntegrationModule,
    AuditLogModule,
  ],
  controllers: [SyncController],
  providers: [SyncRepository, SyncService],
  exports: [SyncRepository, SyncService, TypeOrmModule],
})(SyncModule);

export { SyncModule };
