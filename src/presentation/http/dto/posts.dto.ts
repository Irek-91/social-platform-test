import { z } from 'zod';

export const createPostBodySchema = z.object({
  title: z.string().trim().min(1).max(300),
  content: z.string().trim().min(1).max(10000)
});

export const updatePostBodySchema = z
  .object({
    title: z.string().trim().min(1).max(300).optional(),
    content: z.string().trim().min(1).max(10000).optional()
  })
  .refine((payload) => payload.title !== undefined || payload.content !== undefined, {
    message: 'At least one field (title or content) is required'
  });

export const listPostsQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(100).optional(),
    cursor: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
    authorId: z.string().uuid().optional(),
    search: z.string().min(1).max(100).optional()
  })
  .strict();
