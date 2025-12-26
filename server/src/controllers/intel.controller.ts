import { Request, Response, NextFunction } from 'express';
import { getThreatIntelligence } from '../services/intel.service';
import type { ApiSuccessResponse, ThreatIntelligenceData } from '../types';

export async function getIntelligence(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ip = req.validatedIP!;
    const result = await getThreatIntelligence(ip);

    const response: ApiSuccessResponse<ThreatIntelligenceData> = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}
