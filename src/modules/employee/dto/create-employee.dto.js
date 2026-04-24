import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateEmployeeDto {
  firstName;
  lastName;
  email;
  password;
  role;
}

ApiProperty({ type: String })(CreateEmployeeDto.prototype, 'firstName');
ApiProperty({ type: String })(CreateEmployeeDto.prototype, 'lastName');
ApiProperty({ type: String })(CreateEmployeeDto.prototype, 'email');
ApiProperty({ type: String })(CreateEmployeeDto.prototype, 'password');
ApiProperty({ type: String, required: false, example: 'employee' })(
  CreateEmployeeDto.prototype,
  'role',
);
IsString()(CreateEmployeeDto.prototype, 'firstName');
IsString()(CreateEmployeeDto.prototype, 'lastName');
IsEmail()(CreateEmployeeDto.prototype, 'email');
IsString()(CreateEmployeeDto.prototype, 'password');
MinLength(8)(CreateEmployeeDto.prototype, 'password');
IsOptional()(CreateEmployeeDto.prototype, 'role');
IsString()(CreateEmployeeDto.prototype, 'role');

export { CreateEmployeeDto };
