import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  VersionColumn,
  Index,
} from 'typeorm';
import { Employee } from './employee.entity.js';

export class Balance {
  id;
  employeeId;
  locationId;
  availableDays;
  version;
  lastSyncedAt;
  employee;
}

Entity('balances')(Balance);
PrimaryGeneratedColumn('uuid')(Balance.prototype, 'id');
Column({ type: 'varchar', name: 'employee_id' })(
  Balance.prototype,
  'employeeId',
);
Index('idx_balances_employee_id', ['employeeId'])(Balance);
Column({ type: 'varchar', name: 'location_id' })(
  Balance.prototype,
  'locationId',
);
Index('idx_balances_location_id', ['locationId'])(Balance);
Column({ type: 'float', name: 'available_days', default: 0 })(
  Balance.prototype,
  'availableDays',
);
VersionColumn({ name: 'version' })(Balance.prototype, 'version');
Column({ type: 'datetime', name: 'last_synced_at', nullable: true })(
  Balance.prototype,
  'lastSyncedAt',
);
ManyToOne(
  () => Employee,
  (employee) => employee.balances,
  { onDelete: 'CASCADE' },
)(Balance.prototype, 'employee');
JoinColumn({ name: 'employee_id', referencedColumnName: 'id' })(
  Balance.prototype,
  'employee',
);
