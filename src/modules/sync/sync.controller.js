import { Controller, Post, Body, Get } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';
import { SyncService } from './sync.service.js';
import { CreateSyncDto } from './dto/create-sync.dto.js';
import { BatchSyncDto } from './dto/batch-sync.dto.js';
import { ReconcileSyncDto } from './dto/reconcile-sync.dto.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { UserRole } from '../../database/entities/user.entity.js';

class SyncController {
  constructor(syncService) {
    this.syncService = syncService;
  }

  create(createSyncDto) {
    return this.syncService.create(createSyncDto);
  }

  findAll() {
    return this.syncService.findAll();
  }

  batchSync(batchSyncDto) {
    return this.syncService.runBatchSync(batchSyncDto);
  }

  reconcile(reconcileSyncDto) {
    return this.syncService.runReconciliation(reconcileSyncDto);
  }
}

ApiTags('Sync')(SyncController);
ApiSecurity('access_token')(SyncController);
Controller('sync-jobs')(SyncController);
Reflect.defineMetadata('design:paramtypes', [SyncService], SyncController);
Post()(
  SyncController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'create'),
);
Body()(SyncController.prototype, 'create', 0);
Roles(UserRole.ADMIN)(
  SyncController.prototype,
  'create',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'create'),
);
Reflect.defineMetadata(
  'design:paramtypes',
  [CreateSyncDto],
  SyncController.prototype,
  'create',
);
Get()(
  SyncController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'findAll'),
);
Roles(UserRole.ADMIN)(
  SyncController.prototype,
  'findAll',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'findAll'),
);
Post('batch')(
  SyncController.prototype,
  'batchSync',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'batchSync'),
);
Body()(SyncController.prototype, 'batchSync', 0);
Roles(UserRole.ADMIN)(
  SyncController.prototype,
  'batchSync',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'batchSync'),
);
Reflect.defineMetadata(
  'design:paramtypes',
  [BatchSyncDto],
  SyncController.prototype,
  'batchSync',
);
Post('reconcile')(
  SyncController.prototype,
  'reconcile',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'reconcile'),
);
Body()(SyncController.prototype, 'reconcile', 0);
Roles(UserRole.ADMIN)(
  SyncController.prototype,
  'reconcile',
  Object.getOwnPropertyDescriptor(SyncController.prototype, 'reconcile'),
);
Reflect.defineMetadata(
  'design:paramtypes',
  [ReconcileSyncDto],
  SyncController.prototype,
  'reconcile',
);

export { SyncController };
