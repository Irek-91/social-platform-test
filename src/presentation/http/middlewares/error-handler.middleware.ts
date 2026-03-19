import type { ErrorRequestHandler } from 'express';
import type { Logger } from 'pino';
import { AppError } from '../../../shared/errors/app-error';
import { getRequestId } from './request-context.middleware';

export const createErrorHandlerMiddleware = (logger: Logger): ErrorRequestHandler => {
  const handler: ErrorRequestHandler = (error, _req, res, next) => {
    void next;
    const requestId = getRequestId();
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
          requestId
        }
      });
      return;
    }

    logger.error({ err: error, requestId }, 'Unhandled error');
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
        requestId
      }
    });
  };

  return handler;
};
