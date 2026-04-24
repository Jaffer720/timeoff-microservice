import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

class Employee {
  id;
  firstName;
  lastName;
  email;
  role;
  passwordHash;
  isActive;
  createdAt;
  updatedAt;
}

Entity('employee_records')(Employee);
PrimaryGeneratedColumn('uuid')(Employee.prototype, 'id');
Column({ type: 'varchar', length: 100 })(Employee.prototype, 'firstName');
Column({ type: 'varchar', length: 100 })(Employee.prototype, 'lastName');
Column({ type: 'varchar', unique: true })(Employee.prototype, 'email');
Column({ type: 'varchar', default: 'employee' })(Employee.prototype, 'role');
Column({ type: 'varchar', name: 'password_hash' })(
  Employee.prototype,
  'passwordHash',
);
Column({ type: 'boolean', default: true })(Employee.prototype, 'isActive');
CreateDateColumn({ name: 'created_at' })(Employee.prototype, 'createdAt');
UpdateDateColumn({ name: 'updated_at' })(Employee.prototype, 'updatedAt');

export { Employee };
