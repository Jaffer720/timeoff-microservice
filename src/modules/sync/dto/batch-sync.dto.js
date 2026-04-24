import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

class BatchSyncDto {
  employeeIds;
  applyAnniversaryBonus;
  applyYearlyRefresh;
}

ApiProperty({ type: [String], required: false })(
  BatchSyncDto.prototype,
  'employeeIds',
);
ApiProperty({ type: Boolean, required: false, default: true })(
  BatchSyncDto.prototype,
  'applyAnniversaryBonus',
);
ApiProperty({ type: Boolean, required: false, default: false })(
  BatchSyncDto.prototype,
  'applyYearlyRefresh',
);
IsOptional()(BatchSyncDto.prototype, 'employeeIds');
IsArray()(BatchSyncDto.prototype, 'employeeIds');
IsString({ each: true })(BatchSyncDto.prototype, 'employeeIds');
IsOptional()(BatchSyncDto.prototype, 'applyAnniversaryBonus');
IsBoolean()(BatchSyncDto.prototype, 'applyAnniversaryBonus');
IsOptional()(BatchSyncDto.prototype, 'applyYearlyRefresh');
IsBoolean()(BatchSyncDto.prototype, 'applyYearlyRefresh');

export { BatchSyncDto };
