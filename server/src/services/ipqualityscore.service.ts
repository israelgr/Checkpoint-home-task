import { config } from '../config/env';
import { httpClient, isRateLimitError, isTimeoutError, isAxiosError } from '../utils/httpClient';
import { ipqsCircuitBreaker, CircuitOpenError } from '../utils/circuitBreaker';
import { externalApiDuration, externalApiRequests } from '../utils/metrics';
import type { IPQualityScoreResponse, DataSourceInfo } from '../types';

export interface IPQualityScoreResult {
  data: IPQualityScoreResponse | null;
  sourceInfo: DataSourceInfo;
}

export async function checkIPWithIPQualityScore(ip: string): Promise<IPQualityScoreResult> {
  const startTime = Date.now();

  try {
    const data = await ipqsCircuitBreaker.execute(async () => {
      const response = await httpClient.get<IPQualityScoreResponse>(
        `${config.ipqualityscore.baseUrl}/${config.ipqualityscore.apiKey}/${ip}`,
        {
          params: {
            strictness: '1',
            allow_public_access_points: 'true',
          },
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message || 'IPQualityScore request failed');
      }

      return response.data;
    });

    const responseTime = Date.now() - startTime;
    externalApiDuration.observe({ api: 'ipqualityscore', status: 'success' }, responseTime / 1000);
    externalApiRequests.inc({ api: 'ipqualityscore', status: 'success' });

    return {
      data,
      sourceInfo: {
        status: 'success',
        responseTime,
      },
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;

    if (error instanceof CircuitOpenError) {
      externalApiRequests.inc({ api: 'ipqualityscore', status: 'circuit_open' });
      return {
        data: null,
        sourceInfo: {
          status: 'circuit_open',
          responseTime,
          error: 'Circuit breaker is open - service temporarily unavailable',
        },
      };
    }

    if (isRateLimitError(error)) {
      externalApiDuration.observe({ api: 'ipqualityscore', status: 'rate_limited' }, responseTime / 1000);
      externalApiRequests.inc({ api: 'ipqualityscore', status: 'rate_limited' });
      return {
        data: null,
        sourceInfo: {
          status: 'rate_limited',
          responseTime,
          error: 'IPQualityScore rate limit exceeded',
        },
      };
    }

    if (isTimeoutError(error)) {
      externalApiDuration.observe({ api: 'ipqualityscore', status: 'timeout' }, responseTime / 1000);
      externalApiRequests.inc({ api: 'ipqualityscore', status: 'timeout' });
      return {
        data: null,
        sourceInfo: {
          status: 'timeout',
          responseTime,
          error: 'IPQualityScore request timed out',
        },
      };
    }

    const errorMessage = isAxiosError(error) ? error.message : (error as Error).message || 'Unknown error';

    externalApiDuration.observe({ api: 'ipqualityscore', status: 'error' }, responseTime / 1000);
    externalApiRequests.inc({ api: 'ipqualityscore', status: 'error' });

    return {
      data: null,
      sourceInfo: {
        status: 'error',
        responseTime,
        error: `IPQualityScore error: ${errorMessage}`,
      },
    };
  }
}
