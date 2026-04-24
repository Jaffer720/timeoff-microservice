import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateAuditLogDto {
  action;
  actorId;
  details;
}

ApiProperty({ type: String, example: 'timeoff.request.created' })(
  CreateAuditLogDto.prototype,
  'action',
);
ApiProperty({ type: String, example: 'f2fb4bd2-4f2f-4312-9ce6-631f33f36b4f' })(
  CreateAuditLogDto.prototype,
  'actorId',
);
ApiProperty({
  type: String,
  required: false,
  example: 'Created request for 3 days annual leave',
})(CreateAuditLogDto.prototype, 'details');
IsString()(CreateAuditLogDto.prototype, 'action');
IsString()(CreateAuditLogDto.prototype, 'actorId');
IsOptional()(CreateAuditLogDto.prototype, 'details');
IsString()(CreateAuditLogDto.prototype, 'details');

export { CreateAuditLogDto };
