import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sync } from './entities/sync.entity.js';

class SyncRepository {
  constructor(repository) {
    this.repository = repository;
  }

  create(payload) {
    return this.repository.create(payload);
  }

  save(syncJob) {
    return this.repository.save(syncJob);
  }

  findAll() {
    return this.repository.find();
  }
}

InjectRepository(Sync)(SyncRepository, undefined, 0);
Injectable()(SyncRepository);
Reflect.defineMetadata('design:paramtypes', [Repository], SyncRepository);

export { SyncRepository };
