import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error(`[Error] ${error.message}`, error.stack);

  res.status(500).json({
    message: 'Internal server error',
    ...(env.nodeEnv === 'development' && { detail: error.message }),
  });
}
