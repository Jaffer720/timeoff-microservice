import { Controller, Post, Body, Get } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { HcmIntegrationService } from './hcm-integration.service.js';
import { CreateHcmIntegrationDto } from './dto/create-hcm-integration.dto.js';

class HcmIntegrationController {
  constructor(hcmIntegrationService) {
    this.hcmIntegrationService = hcmIntegrationService;
  }

  create(createHcmIntegrationDto) {
    return this.hcmIntegrationService.create(createHcmIntegrationDto);
  }

  findAll() {
    return this.hcmIntegrationService.findAll();
  }
}

ApiTags('HcmIntegration')(HcmIntegrationController);
ApiSecurity('access_token')(HcmIntegrationController);
Controller('hcm-integrations')(HcmIntegrationController);
Reflect.defineMetadata(
  'design:paramtypes',
  [HcmIntegrationService],
  HcmIntegrationController,
);
Post()(
  HcmIntegrationController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(HcmIntegrationController.prototype, 'create'),
);
Body()(HcmIntegrationController.prototype, 'create', 0);
Reflect.defineMetadata(
  'design:paramtypes',
  [CreateHcmIntegrationDto],
  HcmIntegrationController.prototype,
  'create',
);
Get()(
  HcmIntegrationController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(
    HcmIntegrationController.prototype,
    'findAll',
  ),
);

export { HcmIntegrationController };
