import request from 'supertest';
import app from '../../src/app';
import * as abuseService from '../../src/services/abuseipdb.service';
import * as ipqsService from '../../src/services/ipqualityscore.service';
import { mockAbuseIPDBData, mockIPQualityScoreData } from '../mocks/mockData';

jest.mock('../../src/services/abuseipdb.service');
jest.mock('../../src/services/ipqualityscore.service');

const mockAbuseService = abuseService as jest.Mocked<typeof abuseService>;
const mockIPQSService = ipqsService as jest.Mocked<typeof ipqsService>;

describe('GET /api/intel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAbuseService.checkIPWithAbuseIPDB.mockResolvedValue({
      data: mockAbuseIPDBData,
      sourceInfo: { status: 'success', responseTime: 150 },
    });
    mockIPQSService.checkIPWithIPQualityScore.mockResolvedValue({
      data: mockIPQualityScoreData,
      sourceInfo: { status: 'success', responseTime: 200 },
    });
  });

  describe('Successful requests', () => {
    test('should return threat intelligence for valid IPv4', async () => {
      const response = await request(app).get('/api/intel').query({ ip: '8.8.8.8' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('ip', '8.8.8.8');
      expect(response.body.data).toHaveProperty('threatScore');
      expect(response.body.data).toHaveProperty('riskLevel');
      expect(response.body.data).toHaveProperty('isVpn');
      expect(response.body.data).toHaveProperty('isProxy');
      expect(response.body.data).toHaveProperty('isTor');
      expect(response.body.data).toHaveProperty('dataSources');
      expect(response.body).toHaveProperty('timestamp');
    });

    test('should return threat intelligence for valid IPv6', async () => {
      const response = await request(app)
        .get('/api/intel')
        .query({ ip: '2001:4860:4860::8888' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.ip).toBe('2001:4860:4860::8888');
    });
  });

  describe('Validation errors', () => {
    test('should return 400 for missing IP parameter', async () => {
      const response = await request(app).get('/api/intel');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('MISSING_PARAMETER');
      expect(response.body.error.message).toContain('required');
    });

    test('should return 400 for invalid IP format', async () => {
      const response = await request(app).get('/api/intel').query({ ip: 'not-an-ip' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_IP');
    });

    test('should return 400 for private IP address', async () => {
      const response = await request(app).get('/api/intel').query({ ip: '192.168.1.1' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_IP');
      expect(response.body.error.message).toContain('Private IP');
    });

    test('should return 400 for loopback address', async () => {
      const response = await request(app).get('/api/intel').query({ ip: '127.0.0.1' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_IP');
    });
  });

  describe('Response structure', () => {
    test('should include all required fields in response', async () => {
      const response = await request(app).get('/api/intel').query({ ip: '8.8.8.8' });

      expect(response.status).toBe(200);
      const { data } = response.body;

      expect(data).toHaveProperty('ip');
      expect(data).toHaveProperty('hostname');
      expect(data).toHaveProperty('isp');
      expect(data).toHaveProperty('country');
      expect(data).toHaveProperty('countryCode');
      expect(data).toHaveProperty('abuseScore');
      expect(data).toHaveProperty('fraudScore');
      expect(data).toHaveProperty('threatScore');
      expect(data).toHaveProperty('riskLevel');
      expect(data).toHaveProperty('isVpn');
      expect(data).toHaveProperty('isProxy');
      expect(data).toHaveProperty('isTor');
      expect(data).toHaveProperty('totalReports');
      expect(data).toHaveProperty('lastReportedAt');
      expect(data).toHaveProperty('recentReports');
      expect(data).toHaveProperty('dataSources');
    });
  });
});

describe('GET /health', () => {
  test('should return health status', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body).toHaveProperty('timestamp');
  });
});

describe('404 handler', () => {
  test('should return 404 for unknown routes', async () => {
    const response = await request(app).get('/api/unknown');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});
