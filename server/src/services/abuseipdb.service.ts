import { config } from '../config/env';
import { httpClient, isRateLimitError, isTimeoutError, isAxiosError } from '../utils/httpClient';
import { abuseIPDBCircuitBreaker, CircuitOpenError } from '../utils/circuitBreaker';
import { externalApiDuration, externalApiRequests } from '../utils/metrics';
import type { AbuseIPDBResponse, AbuseIPDBData, AbuseIPDBErrorResponse, DataSourceInfo } from '../types';

export interface AbuseIPDBResult {
  data: AbuseIPDBData | null;
  sourceInfo: DataSourceInfo;
}

export async function checkIPWithAbuseIPDB(ip: string): Promise<AbuseIPDBResult> {
  const startTime = Date.now();

  try {
    const data = await abuseIPDBCircuitBreaker.execute(async () => {
      const response = await httpClient.get<AbuseIPDBResponse>(
        `${config.abuseipdb.baseUrl}/check`,
        {
          params: {
            ipAddress: ip,
            maxAgeInDays: '90',
            verbose: 'true',
          },
          headers: {
            Key: config.abuseipdb.apiKey,
            Accept: 'application/json',
          },
        }
      );
      return response.data.data;
    });

    const responseTime = Date.now() - startTime;
    externalApiDuration.observe({ api: 'abuseipdb', status: 'success' }, responseTime / 1000);
    externalApiRequests.inc({ api: 'abuseipdb', status: 'success' });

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
      externalApiRequests.inc({ api: 'abuseipdb', status: 'circuit_open' });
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
      externalApiDuration.observe({ api: 'abuseipdb', status: 'rate_limited' }, responseTime / 1000);
      externalApiRequests.inc({ api: 'abuseipdb', status: 'rate_limited' });
      return {
        data: null,
        sourceInfo: {
          status: 'rate_limited',
          responseTime,
          error: 'AbuseIPDB rate limit exceeded',
        },
      };
    }

    if (isTimeoutError(error)) {
      externalApiDuration.observe({ api: 'abuseipdb', status: 'timeout' }, responseTime / 1000);
      externalApiRequests.inc({ api: 'abuseipdb', status: 'timeout' });
      return {
        data: null,
        sourceInfo: {
          status: 'timeout',
          responseTime,
          error: 'AbuseIPDB request timed out',
        },
      };
    }

    let errorMessage = 'Unknown error';
    if (isAxiosError(error)) {
      const errorData = error.response?.data as AbuseIPDBErrorResponse | undefined;
      errorMessage = errorData?.errors?.[0]?.detail || error.message;
    }

    externalApiDuration.observe({ api: 'abuseipdb', status: 'error' }, responseTime / 1000);
    externalApiRequests.inc({ api: 'abuseipdb', status: 'error' });

    return {
      data: null,
      sourceInfo: {
        status: 'error',
        responseTime,
        error: `AbuseIPDB error: ${errorMessage}`,
      },
    };
  }
}
