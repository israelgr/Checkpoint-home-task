export interface AbuseIPDBReport {
  reportedAt: string;
  comment: string;
  categories: number[];
  reporterId: number;
  reporterCountryCode: string;
  reporterCountryName: string;
}

export interface AbuseIPDBData {
  ipAddress: string;
  isPublic: boolean;
  ipVersion: 4 | 6;
  isWhitelisted: boolean | null;
  abuseConfidenceScore: number;
  countryCode: string;
  countryName: string;
  usageType: string;
  isp: string;
  domain: string;
  hostnames: string[];
  isTor: boolean;
  totalReports: number;
  numDistinctUsers: number;
  lastReportedAt: string | null;
  reports?: AbuseIPDBReport[];
}

export interface AbuseIPDBResponse {
  data: AbuseIPDBData;
}

export interface AbuseIPDBErrorResponse {
  errors: Array<{
    detail: string;
    status: number;
  }>;
}
