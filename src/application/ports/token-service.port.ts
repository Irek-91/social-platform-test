import type { UserRole } from '../../domain/user/user-role';

export interface AccessTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface TokenServicePort {
  signAccessToken(payload: AccessTokenPayload): string;
  verifyAccessToken(token: string): AccessTokenPayload;
}
