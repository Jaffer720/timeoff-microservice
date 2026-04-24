import { Controller, Post, Body, Get } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { AuditLogService } from './audit-log.service.js';
import { CreateAuditLogDto } from './dto/create-audit-log.dto.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../database/entities/user.entity.js';

class AuditLogController {
  constructor(auditLogService) {
    this.auditLogService = auditLogService;
  }

  create(createAuditLogDto) {
    return this.auditLogService.create(createAuditLogDto);
  }

  findAll() {
    return this.auditLogService.findAll();
  }
}

ApiTags('AuditLog')(AuditLogController);
ApiSecurity('access_token')(AuditLogController);
Controller('audit-logs')(AuditLogController);
Reflect.defineMetadata(
  'design:paramtypes',
  [AuditLogService],
  AuditLogController,
);
Post()(
  AuditLogController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(AuditLogController.prototype, 'create'),
);
Body()(AuditLogController.prototype, 'create', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [CreateAuditLogDto],
  AuditLogController.prototype,
  'create',
);
Get()(
  AuditLogController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(AuditLogController.prototype, 'findAll'),
);
Roles(UserRole.ADMIN)(
  AuditLogController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(AuditLogController.prototype, 'findAll'),
);

export { AuditLogController };
