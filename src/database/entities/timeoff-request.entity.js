import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Employee } from './employee.entity.js';
import { User } from './user.entity.js';

export const TimeOffRequestStatus = Object.freeze({
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
});

export class TimeOffRequest {
  id;
  employeeId;
  locationId;
  startDate;
  endDate;
  daysRequested;
  reason;
  status;
  managerId;
  createdAt;
  updatedAt;
  employee;
  manager;
}

Entity('time_off_requests')(TimeOffRequest);
PrimaryGeneratedColumn('uuid')(TimeOffRequest.prototype, 'id');
Column({ type: 'varchar', name: 'employee_id' })(
  TimeOffRequest.prototype,
  'employeeId',
);
Index('idx_timeoff_employee_id', ['employeeId'])(TimeOffRequest);
Column({ type: 'varchar', name: 'location_id' })(
  TimeOffRequest.prototype,
  'locationId',
);
Index('idx_timeoff_location_id', ['locationId'])(TimeOffRequest);
Column({ type: 'datetime', name: 'start_date' })(
  TimeOffRequest.prototype,
  'startDate',
);
Column({ type: 'datetime', name: 'end_date' })(
  TimeOffRequest.prototype,
  'endDate',
);
Column({ type: 'float', name: 'days_requested' })(
  TimeOffRequest.prototype,
  'daysRequested',
);
Column({ type: 'text' })(TimeOffRequest.prototype, 'reason');
Column({
  type: 'simple-enum',
  enum: Object.values(TimeOffRequestStatus),
  default: TimeOffRequestStatus.PENDING,
})(TimeOffRequest.prototype, 'status');
Column({ type: 'varchar', name: 'manager_id', nullable: true })(
  TimeOffRequest.prototype,
  'managerId',
);
Index('idx_timeoff_manager_id', ['managerId'])(TimeOffRequest);
CreateDateColumn({ type: 'datetime', name: 'created_at' })(
  TimeOffRequest.prototype,
  'createdAt',
);
UpdateDateColumn({ type: 'datetime', name: 'updated_at' })(
  TimeOffRequest.prototype,
  'updatedAt',
);
ManyToOne(
  () => Employee,
  (employee) => employee.timeOffRequests,
  { onDelete: 'CASCADE' },
)(TimeOffRequest.prototype, 'employee');
JoinColumn({ name: 'employee_id', referencedColumnName: 'id' })(
  TimeOffRequest.prototype,
  'employee',
);
ManyToOne(
  () => User,
  (user) => user.managedRequests,
  { onDelete: 'SET NULL' },
)(TimeOffRequest.prototype, 'manager');
JoinColumn({ name: 'manager_id', referencedColumnName: 'id' })(
  TimeOffRequest.prototype,
  'manager',
);
