import { Controller, Post, Body, Get } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApprovalService } from './approval.service.js';
import { CreateApprovalDto } from './dto/create-approval.dto.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../database/entities/user.entity.js';

class ApprovalController {
  constructor(approvalService) {
    this.approvalService = approvalService;
  }

  create(createApprovalDto) {
    return this.approvalService.create(createApprovalDto);
  }

  findAll() {
    return this.approvalService.findAll();
  }
}

ApiTags('Approval')(ApprovalController);
ApiSecurity('access_token')(ApprovalController);
Controller('approvals')(ApprovalController);
Reflect.defineMetadata(
  'design:paramtypes',
  [ApprovalService],
  ApprovalController,
);
Post()(
  ApprovalController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(ApprovalController.prototype, 'create'),
);
Body()(ApprovalController.prototype, 'create', 0);
Roles(UserRole.MANAGER)(
  ApprovalController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(ApprovalController.prototype, 'create'),
);
Reflect.defineMetadata(
  'design:paramtypes',
  [CreateApprovalDto],
  ApprovalController.prototype,
  'create',
);
Get()(
  ApprovalController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(ApprovalController.prototype, 'findAll'),
);

export { ApprovalController };
