export const postsPaths = {
  '/posts': {
    get: {
      tags: ['Posts'],
      summary: 'List posts (cursor pagination)',
      parameters: [
        { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
        { name: 'cursor', in: 'query', schema: { type: 'string' } },
        { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
        { name: 'authorId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'search', in: 'query', schema: { type: 'string' } }
      ],
      responses: {
        '200': { description: 'OK' }
      }
    },
    post: {
      tags: ['Posts'],
      summary: 'Create post',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'content'],
              properties: {
                title: { type: 'string' },
                content: { type: 'string' }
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
  '/posts/{postId}': {
    get: {
      tags: ['Posts'],
      summary: 'Get post by id',
      parameters: [{ name: 'postId', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        '200': { description: 'OK' },
        '404': { description: 'Post not found' }
      }
    },
    patch: {
      tags: ['Posts'],
      summary: 'Update own post',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'postId', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                content: { type: 'string' }
              },
              minProperties: 1
            }
          }
        }
      },
      responses: {
        '200': { description: 'OK' }
      }
    },
    delete: {
      tags: ['Posts'],
      summary: 'Delete own post',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'postId', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        '204': { description: 'No Content' }
      }
    }
  }
};
