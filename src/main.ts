import 'reflect-metadata';
import http from 'node:http';
import { loadConfig } from './config';
import { createDataSource } from './infrastructure/database/data-source';
import { createLogger } from './infrastructure/logging/logger';
import { createApp } from './app';

const bootstrap = async (): Promise<void> => {
  const config = loadConfig();
  const logger = createLogger(config.logger);
  const dataSource = createDataSource(config.db);

  await dataSource.initialize();
  await dataSource.runMigrations();

  const app = createApp(config, dataSource);
  const server = http.createServer(app);

  server.listen(config.app.port, () => {
    logger.info({ port: config.app.port }, 'Application started');
  });

  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    logger.info({ signal }, 'Shutdown signal received');
    server.close(async () => {
      await dataSource.destroy();
      logger.info('HTTP server and DB connections closed');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
};

void bootstrap();
