import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HcmIntegration } from './entities/hcm-integration.entity.js';

class HcmIntegrationRepository {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    return this.repository.create(payload);
  }

  save(integration) {
    return this.repository.save(integration);
  }

  findAll() {
    return this.repository.find();
  }
}

InjectRepository(HcmIntegration)(HcmIntegrationRepository, undefined, 0);
Injectable()(HcmIntegrationRepository);
Reflect.defineMetadata(
  'design:paramtypes',
  [Repository],
  HcmIntegrationRepository,
);

export { HcmIntegrationRepository };
