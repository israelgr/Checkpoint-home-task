export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface ThreatReport {
  reportedAt: string;
  comment: string;
  categories: number[];
  reporterCountryCode: string;
}

export interface DataSourceInfo {
  status: 'success' | 'error' | 'rate_limited' | 'timeout';
  responseTime: number;
  error?: string;
}

export interface ThreatIntelligenceResult {
  ip: string;
  hostname: string | null;
  isp: string;
  country: string;
  countryCode: string;
  abuseScore: number;
  fraudScore: number;
  threatScore: number;
  riskLevel: RiskLevel;
  isVpn: boolean;
  isProxy: boolean;
  isTor: boolean;
  totalReports: number;
  lastReportedAt: string | null;
  recentReports: ThreatReport[];
  dataSources: {
    abuseipdb: DataSourceInfo;
    ipqualityscore: DataSourceInfo;
  };
}

export interface SearchHistoryEntry {
  id: string;
  ip: string;
  timestamp: string;
  riskLevel: RiskLevel;
  threatScore: number;
}
