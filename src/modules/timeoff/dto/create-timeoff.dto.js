import {
  IsDateString,
  IsString,
  MaxLength,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateTimeoffDto {
  startDate;
  endDate;
  reason;
  managerId;
}

ApiProperty({ type: String, example: '2026-05-01' })(
  CreateTimeoffDto.prototype,
  'startDate',
);
ApiProperty({ type: String, example: '2026-05-03' })(
  CreateTimeoffDto.prototype,
  'endDate',
);
ApiProperty({ type: String, example: 'Family event' })(
  CreateTimeoffDto.prototype,
  'reason',
);
ApiProperty({ type: String, required: false })(
  CreateTimeoffDto.prototype,
  'managerId',
);
IsDateString()(CreateTimeoffDto.prototype, 'startDate');
IsDateString()(CreateTimeoffDto.prototype, 'endDate');
IsString()(CreateTimeoffDto.prototype, 'reason');
IsNotEmpty()(CreateTimeoffDto.prototype, 'reason');
MaxLength(300)(CreateTimeoffDto.prototype, 'reason');
IsOptional()(CreateTimeoffDto.prototype, 'managerId');
IsString()(CreateTimeoffDto.prototype, 'managerId');

export { CreateTimeoffDto };
