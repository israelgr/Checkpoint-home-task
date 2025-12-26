export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type DataSourceStatus = 'success' | 'error' | 'rate_limited' | 'timeout' | 'circuit_open';

export interface DataSourceInfo {
  status: DataSourceStatus;
  responseTime: number;
  error?: string;
}

export interface ThreatReport {
  reportedAt: string;
  comment: string;
  categories: number[];
  reporterCountryCode: string;
}

export interface ThreatIntelligenceData {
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

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
  timestamp: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
