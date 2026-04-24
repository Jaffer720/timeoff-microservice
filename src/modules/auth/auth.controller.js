import { Controller, Post, Body, Req, Res, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { Public } from '../../common/decorators/public.decorator.js';

const ACCESS_TOKEN_COOKIE = 'access_token';
const REFRESH_TOKEN_COOKIE = 'refresh_token';

const parseExpiryToMs = (value, fallbackMs) => {
  if (!value || typeof value !== 'string') {
    return fallbackMs;
  }

  const pattern = /^(\d+)(ms|s|m|h|d)$/;
  const match = value.trim().match(pattern);
  if (!match) {
    const asNumber = Number(value);
    return Number.isFinite(asNumber) ? asNumber * 1000 : fallbackMs;
  }

  const amount = Number(match[1]);
  const unit = match[2];
  const unitToMs = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * unitToMs[unit];
};

class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  getCookieOptions(maxAge) {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge,
      path: '/',
    };
  }

  setAuthCookies(response, tokens) {
    const accessTokenMaxAge = parseExpiryToMs(tokens.expiresIn, 24 * 60 * 60 * 1000);
    const refreshTokenMaxAge = parseExpiryToMs(
      tokens.refreshExpiresIn,
      7 * 24 * 60 * 60 * 1000,
    );

    response.cookie(
      ACCESS_TOKEN_COOKIE,
      tokens.accessToken,
      this.getCookieOptions(accessTokenMaxAge),
    );
    response.cookie(
      REFRESH_TOKEN_COOKIE,
      tokens.refreshToken,
      this.getCookieOptions(refreshTokenMaxAge),
    );
  }

  async login(loginDto, response) {
    const tokens = await this.authService.login(loginDto);
    this.setAuthCookies(response, tokens);
    return tokens;
  }

  async register(registerDto, response) {
    const tokens = await this.authService.register(registerDto);
    this.setAuthCookies(response, tokens);
    return tokens;
  }

  async refresh(request, response) {
    const refreshToken =
      request.cookies?.[REFRESH_TOKEN_COOKIE] || request.body?.refreshToken;
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token cookie is missing');
    }

    const tokens = await this.authService.refreshToken(refreshToken);
    this.setAuthCookies(response, tokens);
    return tokens;
  }
}

ApiTags('Auth')(AuthController);
Controller('auth')(AuthController);
Reflect.defineMetadata('design:paramtypes', [AuthService], AuthController);
Public()(
  AuthController.prototype,
  'login',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'login'),
);
Post('login')(
  AuthController.prototype,
  'login',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'login'),
);
ApiOperation({ summary: 'Authenticate and receive JWT token' })(
  AuthController.prototype,
  'login',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'login'),
);
ApiResponse({ status: 200, description: 'Login successful' })(
  AuthController.prototype,
  'login',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'login'),
);
Body()(AuthController.prototype, 'login', 0);
Res({ passthrough: true })(AuthController.prototype, 'login', 1);
Reflect.defineMetadata(
  'design:paramtypes',
  [LoginDto, Object],
  AuthController.prototype,
  'login',
);
Public()(
  AuthController.prototype,
  'register',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'register'),
);
Post('register')(
  AuthController.prototype,
  'register',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'register'),
);
ApiOperation({ summary: 'Register user and receive tokens' })(
  AuthController.prototype,
  'register',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'register'),
);
ApiResponse({ status: 201, description: 'Registration successful' })(
  AuthController.prototype,
  'register',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'register'),
);
Body()(AuthController.prototype, 'register', 0);
Res({ passthrough: true })(AuthController.prototype, 'register', 1);
Reflect.defineMetadata(
  'design:paramtypes',
  [RegisterDto, Object],
  AuthController.prototype,
  'register',
);
Public()(
  AuthController.prototype,
  'refresh',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'refresh'),
);
Post('refresh')(
  AuthController.prototype,
  'refresh',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'refresh'),
);
ApiOperation({ summary: 'Refresh JWT access token' })(
  AuthController.prototype,
  'refresh',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'refresh'),
);
ApiResponse({ status: 200, description: 'Token refresh successful' })(
  AuthController.prototype,
  'refresh',
  Object.getOwnPropertyDescriptor(AuthController.prototype, 'refresh'),
);
Req()(AuthController.prototype, 'refresh', 0);
Res({ passthrough: true })(AuthController.prototype, 'refresh', 1);
Reflect.defineMetadata('design:paramtypes', [Object, Object], AuthController.prototype, 'refresh');

export { AuthController };
