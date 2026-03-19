import type { Request, RequestHandler, Response } from 'express';

type AsyncRequestHandler = (req: Request, res: Response) => Promise<unknown>;

export const asyncHandler = (handler: AsyncRequestHandler): RequestHandler => {
  return (req, res, next) => {
    void handler(req, res).catch(next);
  };
};
