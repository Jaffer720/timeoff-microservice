import { Injectable } from '@nestjs/common';
import { BalanceRepository } from './balance.repository.js';

class BalanceService {
  constructor(balanceRepository) {
    this.balanceRepository = balanceRepository;
  }

  create(createBalanceDto) {
    const balance = this.balanceRepository.create(createBalanceDto);
    return this.balanceRepository.save(balance);
  }

  findAll() {
    return this.balanceRepository.findAll();
  }
}

Injectable()(BalanceService);
Reflect.defineMetadata(
  'design:paramtypes',
  [BalanceRepository],
  BalanceService,
);

export { BalanceService };
