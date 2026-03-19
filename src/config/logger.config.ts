import type { EnvSchema } from './env.schema';

export interface LoggerConfig {
  level: 'debug' | 'info' | 'warn' | 'error';
}

export const createLoggerConfig = (env: EnvSchema): LoggerConfig => ({
  level: env.NODE_ENV === 'development' ? 'debug' : 'info'
});
