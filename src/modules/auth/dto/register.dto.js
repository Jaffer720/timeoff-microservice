import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../database/entities/user.entity.js';

class RegisterDto {
  name;
  email;
  password;
  role;
}

ApiProperty({ type: String, example: 'Jane Doe' })(
  RegisterDto.prototype,
  'name',
);
ApiProperty({ type: String, example: 'jane@company.com' })(
  RegisterDto.prototype,
  'email',
);
ApiProperty({ type: String, example: 'StrongPass123!' })(
  RegisterDto.prototype,
  'password',
);
ApiProperty({ enum: Object.values(UserRole), example: UserRole.EMPLOYEE })(
  RegisterDto.prototype,
  'role',
);
IsString()(RegisterDto.prototype, 'name');
IsEmail()(RegisterDto.prototype, 'email');
IsString()(RegisterDto.prototype, 'password');
MinLength(8)(RegisterDto.prototype, 'password');
IsEnum(UserRole)(RegisterDto.prototype, 'role');

export { RegisterDto };
