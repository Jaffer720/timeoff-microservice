import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { EmployeeRepository } from './employee.repository.js';

class EmployeeService {
  constructor(employeeRepository) {
    this.employeeRepository = employeeRepository;
  }

  async create(createEmployeeDto) {
    const existing = (await this.employeeRepository.findAll()).find(
      (item) => item.email === createEmployeeDto.email,
    );
    if (existing) {
      throw new ConflictException('Employee with this email already exists');
    }

    const passwordHash = await bcrypt.hash(createEmployeeDto.password, 10);
    const employee = this.employeeRepository.create({
      ...createEmployeeDto,
      role: createEmployeeDto.role || 'employee',
      passwordHash,
    });
    return this.employeeRepository.save(employee);
  }

  findAll() {
    return this.employeeRepository.findAll();
  }

  async findOne(id) {
    const employee = await this.employeeRepository.findById(id);
    if (!employee) {
      throw new NotFoundException('Employee not found');
    }
    return employee;
  }
}

Injectable()(EmployeeService);
Reflect.defineMetadata(
  'design:paramtypes',
  [EmployeeRepository],
  EmployeeService,
);

export { EmployeeService };
