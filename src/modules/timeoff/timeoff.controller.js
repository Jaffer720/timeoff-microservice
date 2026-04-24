import { Controller, Post, Body, Get, Patch, Param, Req } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { TimeoffService } from './timeoff.service.js';
import { CreateTimeoffDto } from './dto/create-timeoff.dto.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../database/entities/user.entity.js';

class TimeoffController {
  constructor(timeoffService) {
    this.timeoffService = timeoffService;
  }

  create(createTimeoffDto, req) {
    return this.timeoffService.create(createTimeoffDto, req.user);
  }

  getById(id) {
    return this.timeoffService.findOne(id);
  }

  cancel(id, req) {
    return this.timeoffService.cancel(id, req.user);
  }

  approve(id, req) {
    return this.timeoffService.approve(id, req.user);
  }

  reject(id, req) {
    return this.timeoffService.reject(id, req.user);
  }
}

ApiTags('TimeOff')(TimeoffController);
ApiSecurity('access_token')(TimeoffController);
Controller('timeoff')(TimeoffController);
Reflect.defineMetadata(
  'design:paramtypes',
  [TimeoffService],
  TimeoffController,
);
Post('request')(
  TimeoffController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'create'),
);
Body()(TimeoffController.prototype, 'create', 0);
Req()(TimeoffController.prototype, 'create', 1);
Roles(UserRole.EMPLOYEE)(
  TimeoffController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'create'),
);
Reflect.defineMetadata(
  'design:paramtypes',
  [CreateTimeoffDto],
  TimeoffController.prototype,
  'create',
);
Get(':id')(
  TimeoffController.prototype,
  'getById',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'getById'),
);
Param('id')(TimeoffController.prototype, 'getById', 0);
Patch(':id/cancel')(
  TimeoffController.prototype,
  'cancel',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'cancel'),
);
Param('id')(TimeoffController.prototype, 'cancel', 0);
Req()(TimeoffController.prototype, 'cancel', 1);
Roles(UserRole.EMPLOYEE)(
  TimeoffController.prototype,
  'cancel',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'cancel'),
);
Patch(':id/approve')(
  TimeoffController.prototype,
  'approve',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'approve'),
);
Param('id')(TimeoffController.prototype, 'approve', 0);
Req()(TimeoffController.prototype, 'approve', 1);
Roles(UserRole.MANAGER)(
  TimeoffController.prototype,
  'approve',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'approve'),
);
Patch(':id/reject')(
  TimeoffController.prototype,
  'reject',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'reject'),
);
Param('id')(TimeoffController.prototype, 'reject', 0);
Req()(TimeoffController.prototype, 'reject', 1);
Roles(UserRole.MANAGER)(
  TimeoffController.prototype,
  'reject',
  Object.getOwnPropertyDescriptor(TimeoffController.prototype, 'reject'),
);

export { TimeoffController };
