import rateLimit from 'express-rate-limit';
import type { Request, Response } from 'express';
import type { ApiErrorResponse } from '../types';

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const forwarded = req.headers['x-forwarded-for'];
    const forwardedIP = typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : undefined;
    return forwardedIP || req.ip || 'unknown';
  },
  handler: (_req: Request, res: Response): void => {
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
      },
      timestamp: new Date().toISOString(),
    };
    res.status(429).json(response);
  },
  skip: (req: Request): boolean => {
    return req.path === '/health';
  },
});
