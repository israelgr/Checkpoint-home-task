import { getThreatIntelligence, clearCache } from '../../src/services/intel.service';
import * as abuseService from '../../src/services/abuseipdb.service';
import * as ipqsService from '../../src/services/ipqualityscore.service';
import {
  mockAbuseIPDBData,
  mockIPQualityScoreData,
  mockMaliciousAbuseIPDBData,
  mockMaliciousIPQualityScoreData,
} from '../mocks/mockData';

jest.mock('../../src/services/abuseipdb.service');
jest.mock('../../src/services/ipqualityscore.service');

const mockAbuseService = abuseService as jest.Mocked<typeof abuseService>;
const mockIPQSService = ipqsService as jest.Mocked<typeof ipqsService>;

describe('Intel Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearCache(); // Clear cache between tests
  });

  describe('Successful responses from both APIs', () => {
    test('should return combined data for safe IP', async () => {
      mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
        data: mockAbuseIPDBData,
        sourceInfo: { status: 'success', responseTime: 150 },
      });
      mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
        data: mockIPQualityScoreData,
        sourceInfo: { status: 'success', responseTime: 200 },
      });

      const result = await getThreatIntelligence('8.8.8.8');

      expect(result.ip).toBe('8.8.8.8');
      expect(result.hostname).toBe('dns.google');
      expect(result.isp).toBe('Google LLC');
      expect(result.country).toBe('United States of America');
      expect(result.countryCode).toBe('US');
      expect(result.abuseScore).toBe(0);
      expect(result.fraudScore).toBe(0);
      expect(result.threatScore).toBe(0);
      expect(result.riskLevel).toBe('low');
      expect(result.isVpn).toBe(false);
      expect(result.isProxy).toBe(false);
      expect(result.isTor).toBe(false);
      expect(result.dataSources.abuseipdb.status).toBe('success');
      expect(result.dataSources.ipqualityscore.status).toBe('success');
    });

    test('should return high risk for malicious IP', async () => {
      mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
        data: mockMaliciousAbuseIPDBData,
        sourceInfo: { status: 'success', responseTime: 150 },
      });
      mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
        data: mockMaliciousIPQualityScoreData,
        sourceInfo: { status: 'success', responseTime: 200 },
      });

      const result = await getThreatIntelligence('185.220.101.1');

      expect(result.threatScore).toBeGreaterThanOrEqual(80);
      expect(result.riskLevel).toBe('critical');
      expect(result.isVpn).toBe(true);
      expect(result.isProxy).toBe(true);
      expect(result.isTor).toBe(true);
      expect(result.totalReports).toBe(1523);
    });
  });

  describe('Partial API failures (graceful degradation)', () => {
    test('should return partial data when AbuseIPDB fails', async () => {
      mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
        data: null,
        sourceInfo: { status: 'error', responseTime: 100, error: 'API Error' },
      });
      mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
        data: mockIPQualityScoreData,
        sourceInfo: { status: 'success', responseTime: 200 },
      });

      const result = await getThreatIntelligence('8.8.8.8');

      expect(result.ip).toBe('8.8.8.8');
      expect(result.fraudScore).toBe(0);
      expect(result.abuseScore).toBe(0);
      expect(result.dataSources.abuseipdb.status).toBe('error');
      expect(result.dataSources.ipqualityscore.status).toBe('success');
    });

    test('should return partial data when IPQS fails', async () => {
      mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
        data: mockAbuseIPDBData,
        sourceInfo: { status: 'success', responseTime: 150 },
      });
      mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
        data: null,
        sourceInfo: { status: 'rate_limited', responseTime: 50, error: 'Rate limited' },
      });

      const result = await getThreatIntelligence('8.8.8.8');

      expect(result.ip).toBe('8.8.8.8');
      expect(result.abuseScore).toBe(0);
      expect(result.fraudScore).toBe(0);
      expect(result.dataSources.abuseipdb.status).toBe('success');
      expect(result.dataSources.ipqualityscore.status).toBe('rate_limited');
    });

    test('should throw error when both APIs fail', async () => {
      mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
        data: null,
        sourceInfo: { status: 'timeout', responseTime: 10000, error: 'Timeout' },
      });
      mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
        data: null,
        sourceInfo: { status: 'error', responseTime: 100, error: 'Error' },
      });

      await expect(getThreatIntelligence('8.8.8.8')).rejects.toThrow(
        'Unable to fetch threat intelligence data'
      );
    });

    test('should throw rate limit error when both APIs are rate limited', async () => {
      mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
        data: null,
        sourceInfo: { status: 'rate_limited', responseTime: 100, error: 'Rate limited' },
      });
      mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
        data: null,
        sourceInfo: { status: 'rate_limited', responseTime: 100, error: 'Rate limited' },
      });

      await expect(getThreatIntelligence('8.8.8.8')).rejects.toThrow(
        'Rate limit reached, try again later'
      );
    });
  });

  describe('Risk level calculation', () => {
    test.each([
      [0, 0, 'low'],
      [10, 20, 'low'],
      [40, 45, 'medium'],
      [60, 70, 'high'],
      [90, 95, 'critical'],
    ])(
      'abuseScore=%d, fraudScore=%d should result in %s risk',
      async (abuseScore, fraudScore, expectedLevel) => {
        mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
          data: { ...mockAbuseIPDBData, abuseConfidenceScore: abuseScore },
          sourceInfo: { status: 'success', responseTime: 150 },
        });
        mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
          data: { ...mockIPQualityScoreData, fraud_score: fraudScore },
          sourceInfo: { status: 'success', responseTime: 200 },
        });

        const result = await getThreatIntelligence('8.8.8.8');
        expect(result.riskLevel).toBe(expectedLevel);
      }
    );
  });
});
