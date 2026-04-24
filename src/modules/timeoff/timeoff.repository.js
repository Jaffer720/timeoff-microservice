import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Timeoff } from './entities/timeoff.entity.js';

class TimeoffRepository {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    return this.repository.create(payload);
  }

  save(timeoff) {
    return this.repository.save(timeoff);
  }

  findAll() {
    return this.repository.find();
  }

  findById(id) {
    return this.repository.findOne({ where: { id } });
  }

  findOverlapping(employeeId, startDate, endDate) {
    return this.repository
      .createQueryBuilder('timeoff')
      .where('timeoff.employee_id = :employeeId', { employeeId })
      .andWhere('timeoff.status IN (:...statuses)', {
        statuses: ['PENDING', 'APPROVED'],
      })
      .andWhere(
        '(timeoff.start_date <= :endDate AND timeoff.end_date >= :startDate)',
        {
          startDate,
          endDate,
        },
      )
      .getOne();
  }
}

InjectRepository(Timeoff)(TimeoffRepository, undefined, 0);
Injectable()(TimeoffRepository);
Reflect.defineMetadata('design:paramtypes', [Repository], TimeoffRepository);

export { TimeoffRepository };
