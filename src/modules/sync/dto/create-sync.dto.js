import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateSyncDto {
  targetSystem;
  triggerType;
  status;
}

ApiProperty({ type: String, example: 'hcm' })(
  CreateSyncDto.prototype,
  'targetSystem',
);
ApiProperty({ type: String, example: 'manual' })(
  CreateSyncDto.prototype,
  'triggerType',
);
ApiProperty({ type: String, required: false, example: 'queued' })(
  CreateSyncDto.prototype,
  'status',
);
IsString()(CreateSyncDto.prototype, 'targetSystem');
IsString()(CreateSyncDto.prototype, 'triggerType');
IsOptional()(CreateSyncDto.prototype, 'status');
IsString()(CreateSyncDto.prototype, 'status');

export { CreateSyncDto };
