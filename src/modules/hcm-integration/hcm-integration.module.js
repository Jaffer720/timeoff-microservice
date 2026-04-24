import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HcmIntegration } from './entities/hcm-integration.entity.js';
import { HcmIntegrationController } from './hcm-integration.controller.js';
import { HcmIntegrationRepository } from './hcm-integration.repository.js';
import { HcmIntegrationService } from './hcm-integration.service.js';
import { AuditLogModule } from '../audit-log/audit-log.module.js';

class HcmIntegrationModule {}

Module({
  imports: [TypeOrmModule.forFeature([HcmIntegration]), AuditLogModule],
  controllers: [HcmIntegrationController],
  providers: [HcmIntegrationRepository, HcmIntegrationService],
  exports: [HcmIntegrationRepository, HcmIntegrationService, TypeOrmModule],
})(HcmIntegrationModule);

export { HcmIntegrationModule };
