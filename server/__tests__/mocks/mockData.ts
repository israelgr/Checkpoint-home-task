import type { AbuseIPDBData, IPQualityScoreResponse } from '../../src/types';

export const mockAbuseIPDBData: AbuseIPDBData = {
  ipAddress: '8.8.8.8',
  isPublic: true,
  ipVersion: 4,
  isWhitelisted: false,
  abuseConfidenceScore: 0,
  countryCode: 'US',
  countryName: 'United States of America',
  usageType: 'Data Center/Web Hosting/Transit',
  isp: 'Google LLC',
  domain: 'google.com',
  hostnames: ['dns.google'],
  isTor: false,
  totalReports: 0,
  numDistinctUsers: 0,
  lastReportedAt: null,
  reports: [],
};

export const mockMaliciousAbuseIPDBData: AbuseIPDBData = {
  ...mockAbuseIPDBData,
  ipAddress: '185.220.101.1',
  abuseConfidenceScore: 100,
  isTor: true,
  totalReports: 1523,
  numDistinctUsers: 412,
  lastReportedAt: '2025-01-15T10:30:00Z',
  reports: [
    {
      reportedAt: '2025-01-15T10:30:00Z',
      comment: 'Tor exit node used for scanning',
      categories: [14, 18],
      reporterId: 12345,
      reporterCountryCode: 'US',
      reporterCountryName: 'United States',
    },
  ],
};

export const mockIPQualityScoreData: IPQualityScoreResponse = {
  success: true,
  message: 'Success',
  request_id: 'test-request-id',
  fraud_score: 0,
  country_code: 'US',
  city: 'Mountain View',
  region: 'California',
  ISP: 'Google LLC',
  ASN: 15169,
  organization: 'Google LLC',
  host: 'dns.google',
  proxy: false,
  vpn: false,
  tor: false,
  active_vpn: false,
  active_tor: false,
  is_crawler: false,
  connection_type: 'Data Center',
  recent_abuse: false,
  abuse_velocity: 'none',
  bot_status: false,
  timezone: 'America/Los_Angeles',
  mobile: false,
  latitude: 37.386,
  longitude: -122.0838,
};

export const mockMaliciousIPQualityScoreData: IPQualityScoreResponse = {
  ...mockIPQualityScoreData,
  fraud_score: 95,
  vpn: true,
  active_vpn: true,
  proxy: true,
  tor: true,
  recent_abuse: true,
  abuse_velocity: 'high',
};
