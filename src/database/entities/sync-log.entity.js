import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export class SyncLog {
  id;
  endpoint;
  requestPayload;
  responsePayload;
  statusCode;
  syncType;
  createdAt;
}

Entity('sync_logs')(SyncLog);
PrimaryGeneratedColumn('uuid')(SyncLog.prototype, 'id');
Column({ type: 'varchar', length: 255 })(SyncLog.prototype, 'endpoint');
Index('idx_sync_logs_endpoint', ['endpoint'])(SyncLog);
Column({ type: 'text', name: 'request_payload', nullable: true })(
  SyncLog.prototype,
  'requestPayload',
);
Column({ type: 'text', name: 'response_payload', nullable: true })(
  SyncLog.prototype,
  'responsePayload',
);
Column({ type: 'int', name: 'status_code' })(SyncLog.prototype, 'statusCode');
Index('idx_sync_logs_status_code', ['statusCode'])(SyncLog);
Column({ type: 'varchar', name: 'sync_type', length: 80 })(
  SyncLog.prototype,
  'syncType',
);
Index('idx_sync_logs_sync_type', ['syncType'])(SyncLog);
CreateDateColumn({ type: 'datetime', name: 'created_at' })(
  SyncLog.prototype,
  'createdAt',
);
