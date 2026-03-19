import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ValidationError } from '../../../shared/errors/app-error';

export const validateBody =
  <TSchema extends ZodTypeAny>(schema: TSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new ValidationError('Invalid request body', {
          issues: parsed.error.flatten()
        })
      );
      return;
    }

    req.body = parsed.data;
    next();
  };

export const validateQuery =
  <TSchema extends ZodTypeAny>(schema: TSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      next(
        new ValidationError('Invalid query', {
          issues: parsed.error.flatten()
        })
      );
      return;
    }

    req.query = parsed.data;
    next();
  };
