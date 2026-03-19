import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';

export interface HttpMetricLabels {
  method: string;
  route: string;
  status_code: string;
}

export class MetricsService {
  public readonly registry: Registry;
  public readonly httpRequestDuration: Histogram<'method' | 'route' | 'status_code'>;
  public readonly httpErrorsTotal: Counter<'method' | 'route' | 'status_code'>;

  public constructor() {
    this.registry = new Registry();
    collectDefaultMetrics({ register: this.registry });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request latency in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
      registers: [this.registry]
    });

    this.httpErrorsTotal = new Counter({
      name: 'http_errors_total',
      help: 'Total number of HTTP errors',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.registry]
    });
  }

  public observeHttp(labels: HttpMetricLabels, durationMs: number): void {
    this.httpRequestDuration.observe(labels, durationMs / 1000);
    if (Number(labels.status_code) >= 400) {
      this.httpErrorsTotal.inc(labels);
    }
  }
}
