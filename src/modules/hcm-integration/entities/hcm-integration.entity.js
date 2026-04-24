import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

class HcmIntegration {
  id;
  provider;
  endpoint;
  status;
  createdAt;
  updatedAt;
}

Entity('hcm_integrations')(HcmIntegration);
PrimaryGeneratedColumn('uuid')(HcmIntegration.prototype, 'id');
Column({ type: 'varchar', length: 100 })(HcmIntegration.prototype, 'provider');
Column({ type: 'varchar', length: 255 })(HcmIntegration.prototype, 'endpoint');
Column({ type: 'varchar', default: 'active' })(
  HcmIntegration.prototype,
  'status',
);
CreateDateColumn({ name: 'created_at' })(HcmIntegration.prototype, 'createdAt');
UpdateDateColumn({ name: 'updated_at' })(HcmIntegration.prototype, 'updatedAt');

export { HcmIntegration };
