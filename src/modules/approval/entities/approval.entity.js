import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

class Approval {
  id;
  timeoffId;
  approverId;
  decision;
  createdAt;
}

Entity('approvals')(Approval);
PrimaryGeneratedColumn('uuid')(Approval.prototype, 'id');
Column({ type: 'varchar', name: 'timeoff_id' })(
  Approval.prototype,
  'timeoffId',
);
Column({ type: 'varchar', name: 'approver_id' })(
  Approval.prototype,
  'approverId',
);
Column({ type: 'varchar', length: 50 })(Approval.prototype, 'decision');
CreateDateColumn({ name: 'created_at' })(Approval.prototype, 'createdAt');

export { Approval };
