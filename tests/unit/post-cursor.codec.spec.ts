import { ValidationError } from '../../src/shared/errors/app-error';
import {
  decodePostCursor,
  encodePostCursor
} from '../../src/infrastructure/database/repositories/post-cursor.codec';

describe('post-cursor.codec', () => {
  it('encodes and decodes valid cursor payload', () => {
    const payload = {
      sortOrder: 'desc' as const,
      sortValue: '2026-03-18 21:10:15.123456',
      id: '00000000-0000-4000-9000-000000000001'
    };

    const token = encodePostCursor(payload);
    const decoded = decodePostCursor(token);

    expect(decoded).toEqual(payload);
  });

  it('throws ValidationError for malformed cursor token', () => {
    expect(() => decodePostCursor('not-base64-token')).toThrow(ValidationError);
  });

  it('throws ValidationError for unsupported cursor shape', () => {
    const legacyToken = Buffer.from(
      JSON.stringify({
        createdAt: '2026-03-18T21:10:15.123Z',
        id: '00000000-0000-4000-9000-000000000001'
      }),
      'utf8'
    ).toString('base64url');

    expect(() => decodePostCursor(legacyToken)).toThrow(ValidationError);
  });
});
