import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MockHcmBalance } from './entities/mock-hcm-balance.entity.js';
import { MockHcmController } from './mock-hcm.controller.js';
import { MockHcmRepository } from './mock-hcm.repository.js';
import { MockHcmService } from './mock-hcm.service.js';

class MockHcmModule {}

Module({
  imports: [TypeOrmModule.forFeature([MockHcmBalance])],
  controllers: [MockHcmController],
  providers: [MockHcmRepository, MockHcmService],
  exports: [MockHcmRepository, MockHcmService, TypeOrmModule],
})(MockHcmModule);

export { MockHcmModule };
