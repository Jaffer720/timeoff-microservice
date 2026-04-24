import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

class ExternalAdjustmentMockHcmDto {
  employeeId;
  deltaDays;
  reason;
  forceFail;
}

ApiProperty({ type: String })(
  ExternalAdjustmentMockHcmDto.prototype,
  'employeeId',
);
ApiProperty({ type: Number, example: 1.5 })(
  ExternalAdjustmentMockHcmDto.prototype,
  'deltaDays',
);
ApiProperty({ type: String, required: false })(
  ExternalAdjustmentMockHcmDto.prototype,
  'reason',
);
ApiProperty({ type: Boolean, required: false })(
  ExternalAdjustmentMockHcmDto.prototype,
  'forceFail',
);
IsString()(ExternalAdjustmentMockHcmDto.prototype, 'employeeId');
IsNumber()(ExternalAdjustmentMockHcmDto.prototype, 'deltaDays');
IsOptional()(ExternalAdjustmentMockHcmDto.prototype, 'reason');
IsString()(ExternalAdjustmentMockHcmDto.prototype, 'reason');
IsOptional()(ExternalAdjustmentMockHcmDto.prototype, 'forceFail');
IsBoolean()(ExternalAdjustmentMockHcmDto.prototype, 'forceFail');

export { ExternalAdjustmentMockHcmDto };
