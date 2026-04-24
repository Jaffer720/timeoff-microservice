import { IsUUID, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateApprovalDto {
  timeoffId;
  approverId;
  decision;
}

ApiProperty({ type: String, example: 'e56e7d12-36d8-4dcb-bf53-88f788a2756c' })(
  CreateApprovalDto.prototype,
  'timeoffId',
);
ApiProperty({ type: String, example: 'f2fb4bd2-4f2f-4312-9ce6-631f33f36b4f' })(
  CreateApprovalDto.prototype,
  'approverId',
);
ApiProperty({ type: String, example: 'approved' })(
  CreateApprovalDto.prototype,
  'decision',
);
IsUUID()(CreateApprovalDto.prototype, 'timeoffId');
IsUUID()(CreateApprovalDto.prototype, 'approverId');
IsString()(CreateApprovalDto.prototype, 'decision');

export { CreateApprovalDto };
