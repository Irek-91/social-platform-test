import type { NextFunction, Request, Response } from 'express';
import type { TokenServicePort } from '../../../application/ports/token-service.port';
import { USER_ROLES, type UserRole } from '../../../domain/user/user-role';
import { ForbiddenError, UnauthorizedError } from '../../../shared/errors/app-error';

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
    email: string;
    role: UserRole;
  };
}

export const createAuthMiddleware =
  (tokenService: TokenServicePort) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const authorization = req.header('authorization');
    if (!authorization) {
      next(new UnauthorizedError());
      return;
    }

    const [scheme, token] = authorization.split(' ');
    if (scheme !== 'Bearer' || !token) {
      next(new UnauthorizedError('Invalid authorization header format'));
      return;
    }

    const payload = tokenService.verifyAccessToken(token);
    if (!USER_ROLES.includes(payload.role)) {
      next(new UnauthorizedError('Invalid token role'));
      return;
    }

    req.auth = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role
    };
    next();
  };

export const requireRoles =
  (...roles: UserRole[]) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new UnauthorizedError());
      return;
    }

    if (!roles.includes(req.auth.role)) {
      next(new ForbiddenError('Insufficient role permissions'));
      return;
    }

    next();
  };
