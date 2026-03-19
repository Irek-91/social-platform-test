import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import type { DataSource } from 'typeorm';
import { createContainer } from './container';
import type { Config } from './config';
import { createAuthRoutes } from './presentation/http/routes/auth.routes';
import { createPostsRoutes } from './presentation/http/routes/posts.routes';
import { createSystemRoutes } from './presentation/http/routes/system.routes';
import { createErrorHandlerMiddleware } from './presentation/http/middlewares/error-handler.middleware';
import { createHttpMetricsMiddleware } from './presentation/http/middlewares/http-metrics.middleware';
import { notFoundMiddleware } from './presentation/http/middlewares/not-found.middleware';
import { requestContextMiddleware } from './presentation/http/middlewares/request-context.middleware';
import { openApiDocument } from './presentation/http/swagger/openapi';

export const createApp = (config: Config, dataSource: DataSource): express.Express => {
  const container = createContainer(config, dataSource);

  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(requestContextMiddleware);
  app.use(
    pinoHttp({
      logger: container.logger,
      autoLogging: {
        ignore: (req) =>
          req.url.startsWith('/health') ||
          req.url.startsWith('/metrics') ||
          req.url.startsWith('/docs')
      },
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) {
          return 'error';
        }
        if (res.statusCode >= 400) {
          return 'warn';
        }
        return 'info';
      },
      serializers: {
        req: (req) => ({
          method: req.method,
          url: req.url,
          requestId: req.headers['x-request-id']
        }),
        res: (res) => ({
          statusCode: res.statusCode
        })
      }
    })
  );
  app.use(createHttpMetricsMiddleware(container.metricsService));

  app.use('/auth', createAuthRoutes(container.authController, container.tokenService));
  app.use('/posts', createPostsRoutes(container.postsController, container.tokenService));
  app.use(createSystemRoutes(container.systemController));
  app.use(
    '/docs',
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'script-src': ["'self'", "'unsafe-inline'"],
          'style-src': ["'self'", 'https:', "'unsafe-inline'"],
          'img-src': ["'self'", 'data:'],
          'upgrade-insecure-requests': config.app.nodeEnv === 'production' ? [] : null
        }
      }
    }),
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument)
  );

  app.use(notFoundMiddleware);
  app.use(createErrorHandlerMiddleware(container.logger));
  return app;
};
