import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

class SyncDiscrepancy {
  id;
  syncJobId;
  employeeId;
  localRemainingDays;
  hcmRemainingDays;
  difference;
  resolution;
  status;
  details;
  createdAt;
}

Entity('sync_discrepancies')(SyncDiscrepancy);
PrimaryGeneratedColumn('uuid')(SyncDiscrepancy.prototype, 'id');
Column({ type: 'varchar', name: 'sync_job_id', nullable: true })(
  SyncDiscrepancy.prototype,
  'syncJobId',
);
Column({ type: 'varchar', name: 'employee_id' })(
  SyncDiscrepancy.prototype,
  'employeeId',
);
Column({ type: 'float', name: 'local_remaining_days' })(
  SyncDiscrepancy.prototype,
  'localRemainingDays',
);
Column({ type: 'float', name: 'hcm_remaining_days' })(
  SyncDiscrepancy.prototype,
  'hcmRemainingDays',
);
Column({ type: 'float' })(SyncDiscrepancy.prototype, 'difference');
Column({ type: 'varchar', length: 100 })(
  SyncDiscrepancy.prototype,
  'resolution',
);
Column({ type: 'varchar', length: 50, default: 'open' })(
  SyncDiscrepancy.prototype,
  'status',
);
Column({ type: 'text', nullable: true })(SyncDiscrepancy.prototype, 'details');
CreateDateColumn({ name: 'created_at' })(
  SyncDiscrepancy.prototype,
  'createdAt',
);

export { SyncDiscrepancy };
