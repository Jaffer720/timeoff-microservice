import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { Employee } from './employee.entity.js';
import { TimeOffRequest } from './timeoff-request.entity.js';

export const UserRole = Object.freeze({
  EMPLOYEE: 'EMPLOYEE',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
});

export class User {
  id;
  name;
  email;
  passwordHash;
  refreshTokenHash;
  role;
  createdAt;
  employee;
  managedRequests;
}

Entity('users')(User);
PrimaryGeneratedColumn('uuid')(User.prototype, 'id');
Column({ type: 'varchar', length: 150 })(User.prototype, 'name');
Column({ type: 'varchar', length: 200, unique: true })(User.prototype, 'email');
Index('idx_users_email', ['email'], { unique: true })(User);
Column({ type: 'varchar', name: 'password_hash' })(
  User.prototype,
  'passwordHash',
);
Column({ type: 'varchar', name: 'refresh_token_hash', nullable: true })(
  User.prototype,
  'refreshTokenHash',
);
Column({
  type: 'simple-enum',
  enum: Object.values(UserRole),
  default: UserRole.EMPLOYEE,
})(User.prototype, 'role');
CreateDateColumn({ type: 'datetime', name: 'created_at' })(
  User.prototype,
  'createdAt',
);
OneToOne(
  () => Employee,
  (employee) => employee.user,
)(User.prototype, 'employee');
OneToMany(
  () => TimeOffRequest,
  (request) => request.manager,
)(User.prototype, 'managedRequests');
