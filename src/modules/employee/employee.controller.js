import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { EmployeeService } from './employee.service.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';

class EmployeeController {
  constructor(employeeService) {
    this.employeeService = employeeService;
  }

  create(createEmployeeDto) {
    return this.employeeService.create(createEmployeeDto);
  }

  findAll() {
    return this.employeeService.findAll();
  }

  findOne(id) {
    return this.employeeService.findOne(id);
  }
}

ApiTags('Employee')(EmployeeController);
ApiSecurity('access_token')(EmployeeController);
Controller('employees')(EmployeeController);
Reflect.defineMetadata(
  'design:paramtypes',
  [EmployeeService],
  EmployeeController,
);
Post()(
  EmployeeController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(EmployeeController.prototype, 'create'),
);
Body()(EmployeeController.prototype, 'create', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [CreateEmployeeDto],
  EmployeeController.prototype,
  'create',
);
Get()(
  EmployeeController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(EmployeeController.prototype, 'findAll'),
);
Get(':id')(
  EmployeeController.prototype,
  'findOne',
  Object.getOwnPropertyDescriptor(EmployeeController.prototype, 'findOne'),
);
Param('id')(EmployeeController.prototype, 'findOne', 0);

export { EmployeeController };
