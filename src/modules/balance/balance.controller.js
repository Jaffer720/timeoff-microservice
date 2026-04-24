import { Controller, Post, Body, Get } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { BalanceService } from './balance.service.js';
import { CreateBalanceDto } from './dto/create-balance.dto.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../database/entities/user.entity.js';

class BalanceController {
  constructor(balanceService) {
    this.balanceService = balanceService;
  }

  create(createBalanceDto) {
    return this.balanceService.create(createBalanceDto);
  }

  findAll() {
    return this.balanceService.findAll();
  }
}

ApiTags('Balance')(BalanceController);
ApiSecurity('access_token')(BalanceController);
Controller('balances')(BalanceController);
Reflect.defineMetadata(
  'design:paramtypes',
  [BalanceService],
  BalanceController,
);
Post()(
  BalanceController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(BalanceController.prototype, 'create'),
);
Body()(BalanceController.prototype, 'create', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [CreateBalanceDto],
  BalanceController.prototype,
  'create',
);
Get()(
  BalanceController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(BalanceController.prototype, 'findAll'),
);
Roles(UserRole.EMPLOYEE)(
  BalanceController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(BalanceController.prototype, 'findAll'),
);

export { BalanceController };
