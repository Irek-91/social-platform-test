export const systemPaths = {
  '/health': {
    get: {
      tags: ['System'],
      summary: 'Health check',
      responses: {
        '200': { description: 'Service is healthy' },
        '503': { description: 'Service degraded' }
      }
    }
  },
  '/metrics': {
    get: {
      tags: ['System'],
      summary: 'Prometheus metrics endpoint',
      responses: {
        '200': { description: 'Metrics text response' }
      }
    }
  }
};
