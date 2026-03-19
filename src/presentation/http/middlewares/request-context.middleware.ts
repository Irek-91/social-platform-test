import { AsyncLocalStorage } from 'node:async_hooks';
import type { NextFunction, Request, Response } from 'express';
import { v7 as uuidv7 } from 'uuid';

interface RequestContextStore {
  requestId: string;
}

const REQUEST_ID_HEADER = 'x-request-id';

const asyncLocalStorage = new AsyncLocalStorage<RequestContextStore>();

export const getRequestId = (): string => {
  return asyncLocalStorage.getStore()?.requestId ?? 'unknown';
};

export const requestContextMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const incomingRequestId = req.header(REQUEST_ID_HEADER);
  const requestId =
    incomingRequestId && incomingRequestId.length > 0 ? incomingRequestId : uuidv7();

  res.setHeader(REQUEST_ID_HEADER, requestId);

  asyncLocalStorage.run({ requestId }, () => {
    next();
  });
};
