import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '../../database/entities/user.entity.js';

const ACCESS_TOKEN_COOKIE = 'access_token';

const PUBLIC_PATH_PREFIXES = ['/docs', '/api/v1/auth', '/api/v1/mock-hcm'];
const PUBLIC_EXACT_PATHS = ['/docs-json'];

function isPublicPath(pathname) {
  if (!pathname) {
    return false;
  }

  if (PUBLIC_EXACT_PATHS.includes(pathname)) {
    return true;
  }

  return PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function getAccessTokenFromCookies(request) {
  return request?.cookies?.[ACCESS_TOKEN_COOKIE] || null;
}

function hasValidRole(payload) {
  return Boolean(payload?.role && Object.values(UserRole).includes(payload.role));
}

function cookieAuthMiddlewareFactory(jwtService, configService) {
  return async (request, _response, next) => {
    if (isPublicPath(request.path)) {
      return next();
    }

    const accessToken = getAccessTokenFromCookies(request);
    if (!accessToken) {
      return next(new UnauthorizedException('Access token cookie is missing'));
    }

    try {
      const payload = await jwtService.verifyAsync(accessToken, {
        secret: configService.get('jwt.secret'),
      });

      if (!hasValidRole(payload)) {
        return next(new UnauthorizedException('Invalid user role in token'));
      }

      request.user = {
        userId: payload.sub,
        email: payload.email,
        role: payload.role,
      };
      return next();
    } catch {
      return next(new UnauthorizedException('Invalid or expired access token'));
    }
  };
}

export { cookieAuthMiddlewareFactory, getAccessTokenFromCookies };
