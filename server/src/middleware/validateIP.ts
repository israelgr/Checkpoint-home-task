import { Request, Response, NextFunction } from 'express';
import { validateIP } from '../utils/ipValidator';
import { AppError } from './errorHandler';

declare module 'express-serve-static-core' {
  interface Request {
    validatedIP?: string;
  }
}

export function validateIPMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const ip = req.query.ip;

  if (!ip) {
    throw new AppError(400, 'MISSING_PARAMETER', 'IP address query parameter is required');
  }

  if (typeof ip !== 'string') {
    throw new AppError(400, 'INVALID_PARAMETER', 'IP address must be a string');
  }

  const validation = validateIP(ip);

  if (!validation.isValid) {
    throw new AppError(400, 'INVALID_IP', validation.error || 'Invalid IP address');
  }

  req.validatedIP = ip.trim();
  next();
}
