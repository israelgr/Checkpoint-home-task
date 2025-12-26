import { checkIPWithAbuseIPDB } from './abuseipdb.service';
import { checkIPWithIPQualityScore } from './ipqualityscore.service';
import { logger } from '../utils/logger';
import { cacheHits, cacheMisses, cacheSize, threatLookups } from '../utils/metrics';
import type {
  ThreatIntelligenceData,
  RiskLevel,
  ThreatReport,
  AbuseIPDBData,
  IPQualityScoreResponse,
} from '../types';

// Cache configuration
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const cache = new Map<string, { data: ThreatIntelligenceData; expires: number }>();

function getCachedResult(ip: string): ThreatIntelligenceData | null {
  const cached = cache.get(ip);
  if (cached && cached.expires > Date.now()) {
    logger.debug({ ip }, 'Cache hit');
    cacheHits.inc();
    return cached.data;
  }
  if (cached) {
    cache.delete(ip);
    cacheSize.set(cache.size);
  }
  cacheMisses.inc();
  return null;
}

function setCachedResult(ip: string, data: ThreatIntelligenceData): void {
  cache.set(ip, { data, expires: Date.now() + CACHE_TTL_MS });
  cacheSize.set(cache.size);
  logger.debug({ ip, ttl: CACHE_TTL_MS }, 'Cached result');
}

// Cleanup expired entries periodically (unref to allow process to exit)
const cleanupInterval = setInterval(() => {
  const now = Date.now();
  let cleaned = 0;
  for (const [ip, entry] of cache.entries()) {
    if (entry.expires <= now) {
      cache.delete(ip);
      cleaned++;
    }
  }
  if (cleaned > 0) {
    cacheSize.set(cache.size);
    logger.debug({ cleaned }, 'Cache cleanup completed');
  }
}, 60 * 1000);
cleanupInterval.unref(); // Allow process to exit even if interval is active

// Export cache stats for health check
export function getCacheStats(): { size: number; ttlMs: number } {
  return { size: cache.size, ttlMs: CACHE_TTL_MS };
}

function calculateRiskLevel(score: number): RiskLevel {
  if (score >= 80) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

function calculateThreatScore(
  abuseData: AbuseIPDBData | null,
  ipqsData: IPQualityScoreResponse | null
): number {
  const abuseScore = abuseData?.abuseConfidenceScore ?? 0;
  const fraudScore = ipqsData?.fraud_score ?? 0;

  if (abuseData && ipqsData) {
    return Math.round(abuseScore * 0.4 + fraudScore * 0.6);
  }

  if (abuseData) {
    return abuseScore;
  }

  if (ipqsData) {
    return fraudScore;
  }

  return 0;
}

function mapReports(abuseData: AbuseIPDBData | null): ThreatReport[] {
  if (!abuseData?.reports) {
    return [];
  }

  return abuseData.reports.slice(0, 5).map((report) => ({
    reportedAt: report.reportedAt,
    comment: report.comment,
    categories: report.categories,
    reporterCountryCode: report.reporterCountryCode,
  }));
}

export async function getThreatIntelligence(ip: string): Promise<ThreatIntelligenceData> {
  // Check cache first
  const cached = getCachedResult(ip);
  if (cached) {
    return cached;
  }

  logger.info({ ip }, 'Fetching threat intelligence');
  const startTime = Date.now();

  const [abuseResult, ipqsResult] = await Promise.all([
    checkIPWithAbuseIPDB(ip),
    checkIPWithIPQualityScore(ip),
  ]);

  // Check if both APIs failed
  const failedStatuses = ['error', 'rate_limited', 'timeout', 'circuit_open'];
  const abuseStatus = abuseResult.sourceInfo.status;
  const ipqsStatus = ipqsResult.sourceInfo.status;

  if (failedStatuses.includes(abuseStatus) && failedStatuses.includes(ipqsStatus)) {
    const isRateLimited = abuseStatus === 'rate_limited' || ipqsStatus === 'rate_limited';
    const error = new Error(
      isRateLimited
        ? 'Rate limit reached, try again later'
        : 'Unable to fetch threat intelligence data'
    );
    (error as Error & { statusCode: number }).statusCode = isRateLimited ? 429 : 503;
    throw error;
  }

  const abuseData = abuseResult.data;
  const ipqsData = ipqsResult.data;

  const threatScore = calculateThreatScore(abuseData, ipqsData);
  const riskLevel = calculateRiskLevel(threatScore);

  const result: ThreatIntelligenceData = {
    ip,
    hostname: abuseData?.hostnames?.[0] || ipqsData?.host || null,
    isp: abuseData?.isp || ipqsData?.ISP || 'Unknown',
    country: abuseData?.countryName || 'Unknown',
    countryCode: abuseData?.countryCode || ipqsData?.country_code || 'Unknown',
    abuseScore: abuseData?.abuseConfidenceScore ?? 0,
    fraudScore: ipqsData?.fraud_score ?? 0,
    threatScore,
    riskLevel,
    isVpn: ipqsData?.vpn || ipqsData?.active_vpn || false,
    isProxy: ipqsData?.proxy || false,
    isTor: abuseData?.isTor || ipqsData?.tor || ipqsData?.active_tor || false,
    totalReports: abuseData?.totalReports ?? 0,
    lastReportedAt: abuseData?.lastReportedAt ?? null,
    recentReports: mapReports(abuseData),
    dataSources: {
      abuseipdb: abuseResult.sourceInfo,
      ipqualityscore: ipqsResult.sourceInfo,
    },
  };

  // Cache the result
  setCachedResult(ip, result);

  // Track metrics
  threatLookups.inc({ risk_level: riskLevel });

  logger.info(
    { ip, threatScore, riskLevel, duration: Date.now() - startTime },
    'Threat intelligence fetched'
  );

  return result;
}

// Export for testing
export function clearCache(): void {
  cache.clear();
}
