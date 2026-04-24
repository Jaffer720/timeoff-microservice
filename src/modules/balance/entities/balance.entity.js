import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  VersionColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

class Balance {
  id;
  employeeId;
  leaveType;
  totalDays;
  usedDays;
  version;
  createdAt;
  updatedAt;
}

Entity('local_balances')(Balance);
PrimaryGeneratedColumn('uuid')(Balance.prototype, 'id');
Column({ type: 'varchar', name: 'employee_id' })(
  Balance.prototype,
  'employeeId',
);
Column({ type: 'varchar', name: 'leave_type', length: 50 })(
  Balance.prototype,
  'leaveType',
);
Column({ name: 'total_days', type: 'float' })(Balance.prototype, 'totalDays');
Column({ name: 'used_days', type: 'float', default: 0 })(
  Balance.prototype,
  'usedDays',
);
VersionColumn({ name: 'version' })(Balance.prototype, 'version');
CreateDateColumn({ name: 'created_at' })(Balance.prototype, 'createdAt');
UpdateDateColumn({ name: 'updated_at' })(Balance.prototype, 'updatedAt');

export { Balance };
