import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

class GetBalanceDto {
  employeeId;
}

ApiProperty({ type: String })(GetBalanceDto.prototype, 'employeeId');
IsString()(GetBalanceDto.prototype, 'employeeId');
IsNotEmpty()(GetBalanceDto.prototype, 'employeeId');

export { GetBalanceDto };
