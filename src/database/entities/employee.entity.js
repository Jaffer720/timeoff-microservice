import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from './user.entity.js';
import { Balance } from './balance.entity.js';
import { TimeOffRequest } from './timeoff-request.entity.js';

export class Employee {
  id;
  userId;
  locationId;
  department;
  joiningDate;
  user;
  balances;
  timeOffRequests;
}

Entity('employees')(Employee);
PrimaryGeneratedColumn('uuid')(Employee.prototype, 'id');
Column({ type: 'varchar', name: 'user_id', unique: true })(
  Employee.prototype,
  'userId',
);
Index('idx_employees_user_id', ['userId'], { unique: true })(Employee);
Column({ type: 'varchar', name: 'location_id' })(
  Employee.prototype,
  'locationId',
);
Index('idx_employees_location_id', ['locationId'])(Employee);
Column({ type: 'varchar', length: 100 })(Employee.prototype, 'department');
Column({ type: 'datetime', name: 'joining_date' })(
  Employee.prototype,
  'joiningDate',
);
OneToOne(
  () => User,
  (user) => user.employee,
  { onDelete: 'CASCADE' },
)(Employee.prototype, 'user');
JoinColumn({ name: 'user_id', referencedColumnName: 'id' })(
  Employee.prototype,
  'user',
);
OneToMany(
  () => Balance,
  (balance) => balance.employee,
)(Employee.prototype, 'balances');
OneToMany(
  () => TimeOffRequest,
  (request) => request.employee,
)(Employee.prototype, 'timeOffRequests');
