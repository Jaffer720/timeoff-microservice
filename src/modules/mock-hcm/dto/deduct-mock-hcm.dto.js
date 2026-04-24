import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  Min,
  IsOptional,
  IsBoolean,
} from 'class-validator';

class DeductMockHcmDto {
  employeeId;
  days;
  requestId;
  forceFail;
}

ApiProperty({ type: String })(DeductMockHcmDto.prototype, 'employeeId');
ApiProperty({ type: Number, example: 2 })(DeductMockHcmDto.prototype, 'days');
ApiProperty({ type: String, required: false })(
  DeductMockHcmDto.prototype,
  'requestId',
);
ApiProperty({ type: Boolean, required: false })(
  DeductMockHcmDto.prototype,
  'forceFail',
);
IsString()(DeductMockHcmDto.prototype, 'employeeId');
IsNumber()(DeductMockHcmDto.prototype, 'days');
Min(0.5)(DeductMockHcmDto.prototype, 'days');
IsOptional()(DeductMockHcmDto.prototype, 'requestId');
IsString()(DeductMockHcmDto.prototype, 'requestId');
IsOptional()(DeductMockHcmDto.prototype, 'forceFail');
IsBoolean()(DeductMockHcmDto.prototype, 'forceFail');

export { DeductMockHcmDto };
