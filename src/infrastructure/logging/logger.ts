import pino from 'pino';
import type { LoggerConfig } from '../../config/logger.config';

export const createLogger = (config: LoggerConfig): pino.Logger =>
  pino({
    level: config.level,
    base: undefined,
    timestamp: pino.stdTimeFunctions.isoTime
  });
