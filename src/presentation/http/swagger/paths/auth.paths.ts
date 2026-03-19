export const authPaths = {
  '/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Register user',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { type: 'string', format: 'email' },
                password: { type: 'string', minLength: 8 }
              }
            }
          }
        }
      },
      responses: {
        '201': { description: 'Created' }
      }
    }
  },
  '/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Login user',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { type: 'string', format: 'email' },
                password: { type: 'string', minLength: 8 }
              }
            }
          }
        }
      },
      responses: {
        '200': { description: 'OK' }
      }
    }
  },
  '/auth/me': {
    get: {
      tags: ['Auth'],
      summary: 'Get current authorized user',
      security: [{ bearerAuth: [] }],
      responses: {
        '200': { description: 'OK' },
        '401': { description: 'Unauthorized' },
        '404': { description: 'User not found' }
      }
    }
  }
};
