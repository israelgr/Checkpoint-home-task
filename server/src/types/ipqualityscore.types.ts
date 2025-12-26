export interface IPQualityScoreResponse {
  success: boolean;
  message: string;
  request_id: string;
  fraud_score: number;
  country_code: string;
  city: string;
  region: string;
  ISP: string;
  ASN: number;
  organization: string;
  host: string;
  proxy: boolean;
  vpn: boolean;
  tor: boolean;
  active_vpn: boolean;
  active_tor: boolean;
  is_crawler: boolean;
  connection_type: string;
  recent_abuse: boolean;
  abuse_velocity: string;
  bot_status: boolean;
  timezone: string;
  mobile: boolean;
  latitude: number;
  longitude: number;
}
