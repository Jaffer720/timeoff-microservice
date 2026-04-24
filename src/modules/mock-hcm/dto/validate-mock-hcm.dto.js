import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  Min,
  IsOptional,
  IsBoolean,
} from 'class-validator';

class ValidateMockHcmDto {
  employeeId;
  days;
  forceFail;
}

ApiProperty({ type: String })(ValidateMockHcmDto.prototype, 'employeeId');
ApiProperty({ type: Number, example: 2 })(ValidateMockHcmDto.prototype, 'days');
ApiProperty({ type: Boolean, required: false })(
  ValidateMockHcmDto.prototype,
  'forceFail',
);
IsString()(ValidateMockHcmDto.prototype, 'employeeId');
IsNumber()(ValidateMockHcmDto.prototype, 'days');
Min(0.5)(ValidateMockHcmDto.prototype, 'days');
IsOptional()(ValidateMockHcmDto.prototype, 'forceFail');
IsBoolean()(ValidateMockHcmDto.prototype, 'forceFail');

export { ValidateMockHcmDto };
