import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateHcmIntegrationDto {
  provider;
  endpoint;
  status;
}

ApiProperty({ type: String, example: 'workday' })(
  CreateHcmIntegrationDto.prototype,
  'provider',
);
ApiProperty({ type: String, example: 'https://hcm.example.com/api/timeoff' })(
  CreateHcmIntegrationDto.prototype,
  'endpoint',
);
ApiProperty({ type: String, example: 'active' })(
  CreateHcmIntegrationDto.prototype,
  'status',
);
IsString()(CreateHcmIntegrationDto.prototype, 'provider');
IsString()(CreateHcmIntegrationDto.prototype, 'endpoint');
IsString()(CreateHcmIntegrationDto.prototype, 'status');

export { CreateHcmIntegrationDto };
