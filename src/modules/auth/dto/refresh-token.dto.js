import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class RefreshTokenDto {
  refreshToken;
}

ApiProperty({ type: String })(RefreshTokenDto.prototype, 'refreshToken');
IsString()(RefreshTokenDto.prototype, 'refreshToken');

export { RefreshTokenDto };
