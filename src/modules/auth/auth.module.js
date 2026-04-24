import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { User } from '../../database/entities/user.entity.js';
import { Employee } from '../../database/entities/employee.entity.js';
import { Balance } from '../../database/entities/balance.entity.js';
import { TimeOffRequest } from '../../database/entities/timeoff-request.entity.js';
import { SyncLog } from '../../database/entities/sync-log.entity.js';
import { JwtStrategy } from '../../common/strategies/jwt.strategy.js';
import { AuditLogModule } from '../audit-log/audit-log.module.js';

class AuthModule {}

Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      User,
      Employee,
      Balance,
      TimeOffRequest,
      SyncLog,
    ]),
    AuditLogModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService) => ({
        secret: configService.get('jwt.secret'),
        signOptions: { expiresIn: configService.get('jwt.expiresIn') },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})(AuthModule);

export { AuthModule };
