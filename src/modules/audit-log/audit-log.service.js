import { Injectable } from '@nestjs/common';
import { AuditLogRepository } from './audit-log.repository.js';

class AuditLogService {
  constructor(auditLogRepository) {
    this.auditLogRepository = auditLogRepository;
  }

  create(createAuditLogDto) {
    const auditLog = this.auditLogRepository.create(createAuditLogDto);
    return this.auditLogRepository.save(auditLog);
  }

  findAll() {
    return this.auditLogRepository.findAll();
  }

  async logEvent(action, actorId, details = null) {
    const auditLog = this.auditLogRepository.create({
      action,
      actorId: actorId || 'system',
      details:
        typeof details === 'string'
          ? details
          : details
            ? JSON.stringify(details)
            : null,
    });
    return this.auditLogRepository.save(auditLog);
  }
}

Injectable()(AuditLogService);
Reflect.defineMetadata(
  'design:paramtypes',
  [AuditLogRepository],
  AuditLogService,
);

export { AuditLogService };
