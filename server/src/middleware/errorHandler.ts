import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import type { ApiErrorResponse } from '../types';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.id;
  const log = req.log || logger;

  if (err instanceof AppError) {
    log.warn(
      {
        code: err.code,
        statusCode: err.statusCode,
        message: err.message,
        requestId,
      },
      'Application error'
    );

    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
      },
      timestamp: new Date().toISOString(),
    };
    res.status(err.statusCode).json(response);
    return;
  }

  log.error(
    {
      error: err.message,
      stack: err.stack,
      requestId,
    },
    'Unexpected error'
  );

  const response: ApiErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
    timestamp: new Date().toISOString(),
  };
  res.status(500).json(response);
}
