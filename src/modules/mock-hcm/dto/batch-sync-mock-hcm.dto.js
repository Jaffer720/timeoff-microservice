import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

class BatchSyncMockHcmDto {
  employeeIds;
  applyAnniversaryBonus;
  applyYearlyRefresh;
  forceFail;
}

ApiProperty({ type: [String], required: false })(
  BatchSyncMockHcmDto.prototype,
  'employeeIds',
);
ApiProperty({ type: Boolean, required: false, default: true })(
  BatchSyncMockHcmDto.prototype,
  'applyAnniversaryBonus',
);
ApiProperty({ type: Boolean, required: false, default: false })(
  BatchSyncMockHcmDto.prototype,
  'applyYearlyRefresh',
);
ApiProperty({ type: Boolean, required: false })(
  BatchSyncMockHcmDto.prototype,
  'forceFail',
);
IsOptional()(BatchSyncMockHcmDto.prototype, 'employeeIds');
IsArray()(BatchSyncMockHcmDto.prototype, 'employeeIds');
IsString({ each: true })(BatchSyncMockHcmDto.prototype, 'employeeIds');
IsOptional()(BatchSyncMockHcmDto.prototype, 'applyAnniversaryBonus');
IsBoolean()(BatchSyncMockHcmDto.prototype, 'applyAnniversaryBonus');
IsOptional()(BatchSyncMockHcmDto.prototype, 'applyYearlyRefresh');
IsBoolean()(BatchSyncMockHcmDto.prototype, 'applyYearlyRefresh');
IsOptional()(BatchSyncMockHcmDto.prototype, 'forceFail');
IsBoolean()(BatchSyncMockHcmDto.prototype, 'forceFail');

export { BatchSyncMockHcmDto };
