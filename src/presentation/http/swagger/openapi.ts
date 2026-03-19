import { paths } from './paths';

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Social Platform API',
    version: '1.0.0',
    description: 'REST API for social platform test assignment'
  },
  servers: [{ url: '/' }],
  tags: [{ name: 'Auth' }, { name: 'Posts' }, { name: 'System' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  paths
};
