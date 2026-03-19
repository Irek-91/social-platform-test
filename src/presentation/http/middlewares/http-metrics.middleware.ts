import type { NextFunction, Request, Response } from 'express';
import type { MetricsService } from '../../../infrastructure/metrics/metrics';

export const createHttpMetricsMiddleware =
  (metricsService: MetricsService) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const start = process.hrtime.bigint();

    res.on('finish', () => {
      const end = process.hrtime.bigint();
      const durationMs = Number(end - start) / 1_000_000;
      const route = req.route?.path ? `${req.baseUrl}${req.route.path}` : req.path;

      metricsService.observeHttp(
        {
          method: req.method,
          route,
          status_code: String(res.statusCode)
        },
        durationMs
      );
    });

    next();
  };
