import type { Request, Response } from 'express';
import type { DataSource } from 'typeorm';
import type { MetricsService } from '../../../infrastructure/metrics/metrics';

export class SystemController {
  public constructor(
    private readonly dataSource: DataSource,
    private readonly metricsService: MetricsService
  ) {}

  public health = async (_req: Request, res: Response): Promise<void> => {
    const isDbHealthy = this.dataSource.isInitialized;
    res.status(isDbHealthy ? 200 : 503).json({
      data: {
        status: isDbHealthy ? 'ok' : 'degraded',
        database: isDbHealthy ? 'up' : 'down'
      }
    });
  };

  public metrics = async (_req: Request, res: Response): Promise<void> => {
    res.setHeader('Content-Type', this.metricsService.registry.contentType);
    const metrics = await this.metricsService.registry.metrics();
    res.status(200).send(metrics);
  };
}
