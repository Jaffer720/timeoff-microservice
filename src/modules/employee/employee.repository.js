import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity.js';

class EmployeeRepository {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    return this.repository.create(payload);
  }

  save(employee) {
    return this.repository.save(employee);
  }

  findAll() {
    return this.repository.find();
  }

  findById(id) {
    return this.repository.findOne({ where: { id } });
  }
}

InjectRepository(Employee)(EmployeeRepository, undefined, 0);
Injectable()(EmployeeRepository);
Reflect.defineMetadata('design:paramtypes', [Repository], EmployeeRepository);

export { EmployeeRepository };
