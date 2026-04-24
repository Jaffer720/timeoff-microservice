import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import bcrypt from 'bcrypt';
import { User, UserRole } from '../../database/entities/user.entity.js';
import { AuditLogService } from '../audit-log/audit-log.service.js';

class AuthService {
  constructor(userRepository, jwtService, configService, auditLogService) {
    this.userRepository = userRepository;
    this.jwtService = jwtService;
    this.configService = configService;
    this.auditLogService = auditLogService;
  }

  async validateUser(email, password) {
    const user = await this.userRepository.findOne({
      where: { email },
    });
    if (!user) {
      await this.auditLogService.logEvent('auth.login.failed', 'system', {
        email,
        reason: 'user_not_found',
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      await this.auditLogService.logEvent('auth.login.failed', user.id, {
        email,
        reason: 'invalid_password',
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async issueTokens(user) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('jwt.secret'),
      expiresIn: this.configService.get('jwt.expiresIn'),
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get('jwt.refreshSecret'),
      expiresIn: this.configService.get('jwt.refreshExpiresIn'),
    });

    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.userRepository.save(user);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get('jwt.expiresIn'),
      refreshExpiresIn: this.configService.get('jwt.refreshExpiresIn'),
    };
  }

  async register(registerDto) {
    const existing = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existing) {
      await this.auditLogService.logEvent('auth.register.failed', existing.id, {
        email: registerDto.email,
        reason: 'email_exists',
      });
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);
    const user = this.userRepository.create({
      name: registerDto.name,
      email: registerDto.email,
      passwordHash,
      role: registerDto.role || UserRole.EMPLOYEE,
    });

    const savedUser = await this.userRepository.save(user);
    await this.auditLogService.logEvent('auth.register.success', savedUser.id, {
      email: savedUser.email,
      role: savedUser.role,
    });
    return this.issueTokens(savedUser);
  }

  async login(loginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    await this.auditLogService.logEvent('auth.login.success', user.id, {
      email: user.email,
    });
    return this.issueTokens(user);
  }

  async refreshToken(refreshToken) {
    let payload;
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get('jwt.refreshSecret'),
      });
    } catch {
      await this.auditLogService.logEvent('auth.refresh.failed', 'system', {
        reason: 'invalid_token',
      });
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
    });
    if (!user || !user.refreshTokenHash) {
      await this.auditLogService.logEvent('auth.refresh.failed', payload.sub, {
        reason: 'token_not_recognized',
      });
      throw new UnauthorizedException('Refresh token not recognized');
    }

    const isTokenValid = await bcrypt.compare(
      refreshToken,
      user.refreshTokenHash,
    );
    if (!isTokenValid) {
      await this.auditLogService.logEvent('auth.refresh.failed', user.id, {
        reason: 'token_mismatch',
      });
      throw new UnauthorizedException('Refresh token mismatch');
    }

    await this.auditLogService.logEvent('auth.refresh.success', user.id, {
      email: user.email,
    });
    return this.issueTokens(user);
  }
}

InjectRepository(User)(AuthService, undefined, 0);
Injectable()(AuthService);
Reflect.defineMetadata(
  'design:paramtypes',
  [Repository, JwtService, ConfigService, AuditLogService],
  AuthService,
);

export { AuthService };
