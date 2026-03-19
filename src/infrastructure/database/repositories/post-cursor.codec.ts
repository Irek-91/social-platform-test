import { z } from 'zod';
import { ValidationError } from '../../../shared/errors/app-error';

interface PostCursorPayload {
  sortOrder: 'asc' | 'desc';
  sortValue: string;
  id: string;
}

const dbDateTimeWithMicrosRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{6}$/;

const currentCursorSchema = z.object({
  sortOrder: z.enum(['asc', 'desc']),
  sortValue: z.string().regex(dbDateTimeWithMicrosRegex),
  id: z.string().uuid()
});

export const encodePostCursor = (payload: PostCursorPayload): string => {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
};

export const decodePostCursor = (cursorToken: string): PostCursorPayload => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(cursorToken, 'base64url').toString('utf8')) as unknown;
  } catch {
    throw new ValidationError('Invalid cursor');
  }

  const current = currentCursorSchema.safeParse(parsed);
  if (current.success) {
    return {
      sortOrder: current.data.sortOrder,
      sortValue: current.data.sortValue,
      id: current.data.id
    };
  }

  throw new ValidationError('Invalid cursor');
};
