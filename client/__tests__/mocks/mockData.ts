import type { ThreatIntelligenceResult, SearchHistoryEntry } from '../../src/types';

export const mockThreatResult: ThreatIntelligenceResult = {
  ip: '8.8.8.8',
  hostname: 'dns.google',
  isp: 'Google LLC',
  country: 'United States of America',
  countryCode: 'US',
  abuseScore: 0,
  fraudScore: 0,
  threatScore: 0,
  riskLevel: 'low',
  isVpn: false,
  isProxy: false,
  isTor: false,
  totalReports: 0,
  lastReportedAt: null,
  recentReports: [],
  dataSources: {
    abuseipdb: { status: 'success', responseTime: 150 },
    ipqualityscore: { status: 'success', responseTime: 200 },
  },
};

export const mockHighRiskResult: ThreatIntelligenceResult = {
  ...mockThreatResult,
  ip: '185.220.101.1',
  abuseScore: 100,
  fraudScore: 95,
  threatScore: 97,
  riskLevel: 'critical',
  isVpn: true,
  isProxy: true,
  isTor: true,
  totalReports: 1523,
  lastReportedAt: '2025-01-15T10:30:00Z',
  recentReports: [
    {
      reportedAt: '2025-01-15T10:30:00Z',
      comment: 'Tor exit node used for scanning',
      categories: [14, 18],
      reporterCountryCode: 'US',
    },
  ],
};

export const mockSearchHistory: SearchHistoryEntry[] = [
  {
    id: 'history-1',
    ip: '8.8.8.8',
    timestamp: '2025-01-15T10:30:00Z',
    riskLevel: 'low',
    threatScore: 0,
  },
  {
    id: 'history-2',
    ip: '1.1.1.1',
    timestamp: '2025-01-14T09:00:00Z',
    riskLevel: 'low',
    threatScore: 5,
  },
];
