import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class LoginDto {
  email;
  password;
}

ApiProperty({ type: String, example: 'admin@company.com' })(
  LoginDto.prototype,
  'email',
);
ApiProperty({ type: String, example: 'StrongPass123!' })(
  LoginDto.prototype,
  'password',
);
IsEmail()(LoginDto.prototype, 'email');
IsString()(LoginDto.prototype, 'password');
MinLength(8)(LoginDto.prototype, 'password');

export { LoginDto };
