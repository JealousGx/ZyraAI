import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // next required for Express to treat this as an error handler
  _next: NextFunction
): void {
  console.error(`[${req.requestId}] Unhandled error: ${err.message}\n${err.stack}`);

  res.status(500).json({
    error: 'Internal server error',
    requestId: req.requestId,
  });
}
