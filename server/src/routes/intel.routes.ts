import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { getIntelligence } from '../controllers/intel.controller';
import { validateIPMiddleware } from '../middleware/validateIP';
import { apiRateLimiter } from '../middleware/rateLimiter';

const router = Router();

const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
): RequestHandler => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

router.get('/intel', apiRateLimiter, validateIPMiddleware, asyncHandler(getIntelligence));

export default router;
