import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

class AuditLog {
  id;
  action;
  actorId;
  details;
  createdAt;
}

Entity('audit_logs')(AuditLog);
PrimaryGeneratedColumn('uuid')(AuditLog.prototype, 'id');
Column({ type: 'varchar', length: 120 })(AuditLog.prototype, 'action');
Column({ type: 'varchar', name: 'actor_id' })(AuditLog.prototype, 'actorId');
Column({ type: 'text', nullable: true })(AuditLog.prototype, 'details');
CreateDateColumn({ name: 'created_at' })(AuditLog.prototype, 'createdAt');

export { AuditLog };
