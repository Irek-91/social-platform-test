import jwt from 'jsonwebtoken';
import type {
  TokenServicePort,
  AccessTokenPayload
} from '../../application/ports/token-service.port';
import type { AuthConfig } from '../../config/auth.config';
import { UnauthorizedError } from '../../shared/errors/app-error';

export class JwtTokenService implements TokenServicePort {
  public constructor(private readonly authConfig: AuthConfig) {}

  public signAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, this.authConfig.accessSecret, {
      expiresIn: this.authConfig.accessTtl as jwt.SignOptions['expiresIn']
    });
  }

  public verifyAccessToken(token: string): AccessTokenPayload {
    try {
      return jwt.verify(token, this.authConfig.accessSecret) as AccessTokenPayload;
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}
