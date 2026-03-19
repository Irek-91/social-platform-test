import dotenv from 'dotenv';
import { createAppConfig, type AppConfig } from './app.config';
import { createAuthConfig, type AuthConfig } from './auth.config';
import { createDatabaseConfig, type DatabaseConfig } from './database.config';
import { parseEnv } from './env.schema';
import { createLoggerConfig, type LoggerConfig } from './logger.config';

export interface Config {
  app: AppConfig;
  db: DatabaseConfig;
  auth: AuthConfig;
  logger: LoggerConfig;
}

export const loadConfig = (): Config => {
  dotenv.config();
  const env = parseEnv(process.env);
  return {
    app: createAppConfig(env),
    db: createDatabaseConfig(env),
    auth: createAuthConfig(env),
    logger: createLoggerConfig(env)
  };
};
