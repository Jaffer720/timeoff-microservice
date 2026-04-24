import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Balance } from './entities/balance.entity.js';

class BalanceRepository {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    return this.repository.create(payload);
  }

  save(balance) {
    return this.repository.save(balance);
  }

  findAll() {
    return this.repository.find();
  }
}

InjectRepository(Balance)(BalanceRepository, undefined, 0);
Injectable()(BalanceRepository);
Reflect.defineMetadata('design:paramtypes', [Repository], BalanceRepository);

export { BalanceRepository };
