import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity.js';

class AuditLogRepository {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    return this.repository.create(payload);
  }

  save(auditLog) {
    return this.repository.save(auditLog);
  }

  findAll() {
    return this.repository.find();
  }
}

InjectRepository(AuditLog)(AuditLogRepository, undefined, 0);
Injectable()(AuditLogRepository);
Reflect.defineMetadata('design:paramtypes', [Repository], AuditLogRepository);

export { AuditLogRepository };
