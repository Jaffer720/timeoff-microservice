import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import bcrypt from 'bcrypt';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service;
  let userRepository;
  let jwtService;
  let configService;
  let auditLogService;

  beforeEach(() => {
    userRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn(),
      verifyAsync: jest.fn(),
    };
    configService = {
      get: jest.fn((key) => {
        const map = {
          'jwt.secret': 'secret',
          'jwt.expiresIn': '1d',
          'jwt.refreshSecret': 'refresh-secret',
          'jwt.refreshExpiresIn': '7d',
        };
        return map[key];
      }),
    };
    auditLogService = {
      logEvent: jest.fn(),
    };
    service = new AuthService(
      userRepository,
      jwtService,
      configService,
      auditLogService,
    );
  });

  it('register hashes password and returns tokens', async () => {
    userRepository.findOne.mockResolvedValue(null);
    userRepository.create.mockImplementation((payload) => payload);
    userRepository.save.mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      role: 'EMPLOYEE',
    });
    jwtService.signAsync
      .mockResolvedValueOnce('access')
      .mockResolvedValueOnce('refresh');
    jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed');

    const result = await service.register({
      name: 'Test User',
      email: 'a@b.com',
      password: 'StrongPass123!',
      role: 'EMPLOYEE',
    });

    expect(result.accessToken).toBe('access');
    expect(result.refreshToken).toBe('refresh');
    expect(userRepository.create).toHaveBeenCalled();
  });

  it('login throws unauthorized for invalid password', async () => {
    userRepository.findOne.mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      passwordHash: 'hashed',
    });
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

    await expect(
      service.login({ email: 'a@b.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('register throws conflict when email exists', async () => {
    userRepository.findOne.mockResolvedValue({ id: 'u1', email: 'a@b.com' });

    await expect(
      service.register({
        name: 'Existing',
        email: 'a@b.com',
        password: 'StrongPass123!',
        role: 'EMPLOYEE',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
