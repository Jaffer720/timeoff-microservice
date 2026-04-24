import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MockHcmService } from './mock-hcm.service.js';
import { GetBalanceDto } from './dto/get-balance.dto.js';
import { ValidateMockHcmDto } from './dto/validate-mock-hcm.dto.js';
import { DeductMockHcmDto } from './dto/deduct-mock-hcm.dto.js';
import { BatchSyncMockHcmDto } from './dto/batch-sync-mock-hcm.dto.js';
import { ExternalAdjustmentMockHcmDto } from './dto/external-adjustment-mock-hcm.dto.js';
import { Public } from '../../common/decorators/public.decorator.js';

class MockHcmController {
  constructor(mockHcmService) {
    this.mockHcmService = mockHcmService;
  }

  getBalance(getBalanceDto) {
    return this.mockHcmService.getBalance(getBalanceDto.employeeId);
  }

  validate(validateDto) {
    return this.mockHcmService.validate(validateDto);
  }

  deduct(deductDto) {
    return this.mockHcmService.deduct(deductDto);
  }

  batchSync(batchSyncDto) {
    return this.mockHcmService.batchSync(batchSyncDto);
  }

  externalAdjustment(externalAdjustmentDto) {
    return this.mockHcmService.externalAdjustment(externalAdjustmentDto);
  }
}

ApiTags('MockHcm')(MockHcmController);
Controller('mock-hcm')(MockHcmController);
Reflect.defineMetadata(
  'design:paramtypes',
  [MockHcmService],
  MockHcmController,
);
Public()(
  MockHcmController.prototype,
  'getBalance',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'getBalance'),
);
Get('balance')(
  MockHcmController.prototype,
  'getBalance',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'getBalance'),
);
Query()(MockHcmController.prototype, 'getBalance', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [GetBalanceDto],
  MockHcmController.prototype,
  'getBalance',
);

Public()(
  MockHcmController.prototype,
  'validate',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'validate'),
);
Post('validate')(
  MockHcmController.prototype,
  'validate',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'validate'),
);
Body()(MockHcmController.prototype, 'validate', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [ValidateMockHcmDto],
  MockHcmController.prototype,
  'validate',
);

Public()(
  MockHcmController.prototype,
  'deduct',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'deduct'),
);
Post('deduct')(
  MockHcmController.prototype,
  'deduct',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'deduct'),
);
Body()(MockHcmController.prototype, 'deduct', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [DeductMockHcmDto],
  MockHcmController.prototype,
  'deduct',
);

Public()(
  MockHcmController.prototype,
  'batchSync',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'batchSync'),
);
Post('batch-sync')(
  MockHcmController.prototype,
  'batchSync',
  Object.getOwnPropertyDescriptor(MockHcmController.prototype, 'batchSync'),
);
Body()(MockHcmController.prototype, 'batchSync', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [BatchSyncMockHcmDto],
  MockHcmController.prototype,
  'batchSync',
);

Public()(
  MockHcmController.prototype,
  'externalAdjustment',
  Object.getOwnPropertyDescriptor(
    MockHcmController.prototype,
    'externalAdjustment',
  ),
);
Post('external-adjustment')(
  MockHcmController.prototype,
  'externalAdjustment',
  Object.getOwnPropertyDescriptor(
    MockHcmController.prototype,
    'externalAdjustment',
  ),
);
Body()(MockHcmController.prototype, 'externalAdjustment', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [ExternalAdjustmentMockHcmDto],
  MockHcmController.prototype,
  'externalAdjustment',
);

export { MockHcmController };
