import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Approval } from './entities/approval.entity.js';

class ApprovalRepository {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    return this.repository.create(payload);
  }

  save(approval) {
    return this.repository.save(approval);
  }

  findAll() {
    return this.repository.find();
  }
}

InjectRepository(Approval)(ApprovalRepository, undefined, 0);
Injectable()(ApprovalRepository);
Reflect.defineMetadata('design:paramtypes', [Repository], ApprovalRepository);

export { ApprovalRepository };
