import type { EnvSchema } from './env.schema';

export interface AuthConfig {
  accessSecret: string;
  accessTtl: string;
}

export const createAuthConfig = (env: EnvSchema): AuthConfig => ({
  accessSecret: env.JWT_ACCESS_SECRET,
  accessTtl: env.JWT_ACCESS_TTL
});
