import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

class MockHcmBalance {
  id;
  employeeId;
  availableDays;
  usedDays;
  lastAnniversaryBonusAt;
  lastYearlyRefreshAt;
  createdAt;
  updatedAt;
}

Entity('mock_hcm_balances')(MockHcmBalance);
PrimaryGeneratedColumn('uuid')(MockHcmBalance.prototype, 'id');
Column({ type: 'varchar', name: 'employee_id', unique: true })(
  MockHcmBalance.prototype,
  'employeeId',
);
Index('idx_mock_hcm_employee_id', ['employeeId'], { unique: true })(
  MockHcmBalance,
);
Column({ type: 'float', name: 'available_days', default: 20 })(
  MockHcmBalance.prototype,
  'availableDays',
);
Column({ type: 'float', name: 'used_days', default: 0 })(
  MockHcmBalance.prototype,
  'usedDays',
);
Column({ type: 'datetime', name: 'last_anniversary_bonus_at', nullable: true })(
  MockHcmBalance.prototype,
  'lastAnniversaryBonusAt',
);
Column({ type: 'datetime', name: 'last_yearly_refresh_at', nullable: true })(
  MockHcmBalance.prototype,
  'lastYearlyRefreshAt',
);
CreateDateColumn({ type: 'datetime', name: 'created_at' })(
  MockHcmBalance.prototype,
  'createdAt',
);
UpdateDateColumn({ type: 'datetime', name: 'updated_at' })(
  MockHcmBalance.prototype,
  'updatedAt',
);

export { MockHcmBalance };
