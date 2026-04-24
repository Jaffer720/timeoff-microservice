import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { MockHcmBalance } from './entities/mock-hcm-balance.entity.js';

class MockHcmRepository {
  constructor(repository) {
    this.repository = repository;
  }

  findByEmployeeId(employeeId) {
    return this.repository.findOne({ where: { employeeId } });
  }

  save(balance) {
    return this.repository.save(balance);
  }

  create(payload) {
    return this.repository.create(payload);
  }

  findAll() {
    return this.repository.find();
  }

  findByEmployeeIds(employeeIds) {
    return this.repository.find({ where: { employeeId: In(employeeIds) } });
  }
}

InjectRepository(MockHcmBalance)(MockHcmRepository, undefined, 0);
Injectable()(MockHcmRepository);
Reflect.defineMetadata('design:paramtypes', [Repository], MockHcmRepository);

export { MockHcmRepository };
