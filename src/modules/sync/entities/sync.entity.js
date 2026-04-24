import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

class Sync {
  id;
  targetSystem;
  triggerType;
  employeeId;
  status;
  attempts;
  statusCode;
  errorMessage;
  payload;
  response;
  createdAt;
  updatedAt;
}

Entity('sync_jobs')(Sync);
PrimaryGeneratedColumn('uuid')(Sync.prototype, 'id');
Column({ type: 'varchar', name: 'target_system', length: 100 })(
  Sync.prototype,
  'targetSystem',
);
Column({ type: 'varchar', name: 'trigger_type', length: 50 })(
  Sync.prototype,
  'triggerType',
);
Column({ type: 'varchar', name: 'employee_id', nullable: true })(
  Sync.prototype,
  'employeeId',
);
Column({ type: 'varchar', default: 'queued' })(Sync.prototype, 'status');
Column({ type: 'int', default: 0 })(Sync.prototype, 'attempts');
Column({ type: 'int', name: 'status_code', nullable: true })(
  Sync.prototype,
  'statusCode',
);
Column({ type: 'text', name: 'error_message', nullable: true })(
  Sync.prototype,
  'errorMessage',
);
Column({ type: 'text', nullable: true })(Sync.prototype, 'payload');
Column({ type: 'text', nullable: true })(Sync.prototype, 'response');
CreateDateColumn({ name: 'created_at' })(Sync.prototype, 'createdAt');
UpdateDateColumn({ name: 'updated_at' })(Sync.prototype, 'updatedAt');

export { Sync };
