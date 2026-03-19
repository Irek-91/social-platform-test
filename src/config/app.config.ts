import type { EnvSchema } from './env.schema';

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
}

export const createAppConfig = (env: EnvSchema): AppConfig => ({
  nodeEnv: env.NODE_ENV,
  port: env.PORT
});
