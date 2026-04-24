import { IsUUID, IsString, IsNumber, Min, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateBalanceDto {
  employeeId;
  leaveType;
  totalDays;
  usedDays;
}

ApiProperty({ type: String, example: 'f2fb4bd2-4f2f-4312-9ce6-631f33f36b4f' })(
  CreateBalanceDto.prototype,
  'employeeId',
);
ApiProperty({ type: String, example: 'annual' })(
  CreateBalanceDto.prototype,
  'leaveType',
);
ApiProperty({ type: Number, example: 20 })(
  CreateBalanceDto.prototype,
  'totalDays',
);
ApiProperty({ type: Number, required: false, example: 0 })(
  CreateBalanceDto.prototype,
  'usedDays',
);
IsUUID()(CreateBalanceDto.prototype, 'employeeId');
IsString()(CreateBalanceDto.prototype, 'leaveType');
IsNumber()(CreateBalanceDto.prototype, 'totalDays');
Min(0)(CreateBalanceDto.prototype, 'totalDays');
IsOptional()(CreateBalanceDto.prototype, 'usedDays');
IsNumber()(CreateBalanceDto.prototype, 'usedDays');
Min(0)(CreateBalanceDto.prototype, 'usedDays');

export { CreateBalanceDto };
