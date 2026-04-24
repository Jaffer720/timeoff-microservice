import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

class ReconcileSyncDto {
  employeeIds;
  dryRun;
}

ApiProperty({ type: [String], required: false })(
  ReconcileSyncDto.prototype,
  'employeeIds',
);
ApiProperty({ type: Boolean, required: false, default: false })(
  ReconcileSyncDto.prototype,
  'dryRun',
);
IsOptional()(ReconcileSyncDto.prototype, 'employeeIds');
IsArray()(ReconcileSyncDto.prototype, 'employeeIds');
IsString({ each: true })(ReconcileSyncDto.prototype, 'employeeIds');
IsOptional()(ReconcileSyncDto.prototype, 'dryRun');
IsBoolean()(ReconcileSyncDto.prototype, 'dryRun');

export { ReconcileSyncDto };
