import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

class Timeoff {
  id;
  employeeId;
  managerId;
  startDate;
  endDate;
  daysRequested;
  reason;
  status;
  createdAt;
  updatedAt;
}

Entity('timeoffs')(Timeoff);
PrimaryGeneratedColumn('uuid')(Timeoff.prototype, 'id');
Column({ type: 'varchar', name: 'employee_id' })(
  Timeoff.prototype,
  'employeeId',
);
Column({ type: 'varchar', name: 'manager_id', nullable: true })(
  Timeoff.prototype,
  'managerId',
);
Column({ type: 'datetime', name: 'start_date' })(
  Timeoff.prototype,
  'startDate',
);
Column({ type: 'datetime', name: 'end_date' })(Timeoff.prototype, 'endDate');
Column({ type: 'float', name: 'days_requested' })(
  Timeoff.prototype,
  'daysRequested',
);
Column({ type: 'varchar', length: 300 })(Timeoff.prototype, 'reason');
Column({ type: 'varchar', default: 'PENDING' })(Timeoff.prototype, 'status');
CreateDateColumn({ name: 'created_at' })(Timeoff.prototype, 'createdAt');
UpdateDateColumn({ name: 'updated_at' })(Timeoff.prototype, 'updatedAt');

export { Timeoff };
