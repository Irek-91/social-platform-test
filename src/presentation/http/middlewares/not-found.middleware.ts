import type { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '../../../shared/errors/app-error';

export const notFoundMiddleware = (_req: Request, _res: Response, next: NextFunction): void => {
  next(new NotFoundError('Route not found'));
};
