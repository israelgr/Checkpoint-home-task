import { isIP } from 'net';

export interface IPValidationResult {
  isValid: boolean;
  version: 4 | 6 | null;
  error?: string;
}

const PRIVATE_IPV4_RANGES = [
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^192\.168\./,
  /^127\./,
  /^0\./,
];

const PRIVATE_IPV6_PATTERNS = [
  /^::1$/i,
  /^fe80:/i,
  /^fc00:/i,
  /^fd/i,
];

function isPrivateIP(ip: string, version: 4 | 6): boolean {
  const patterns = version === 4 ? PRIVATE_IPV4_RANGES : PRIVATE_IPV6_PATTERNS;
  return patterns.some((pattern) => pattern.test(ip));
}

export function validateIP(ip: string): IPValidationResult {
  if (!ip || typeof ip !== 'string') {
    return {
      isValid: false,
      version: null,
      error: 'IP address is required',
    };
  }

  const trimmedIP = ip.trim();
  const version = isIP(trimmedIP);

  if (version === 0) {
    return {
      isValid: false,
      version: null,
      error: 'Invalid IP address format',
    };
  }

  const ipVersion = version as 4 | 6;

  if (isPrivateIP(trimmedIP, ipVersion)) {
    return {
      isValid: false,
      version: ipVersion,
      error: 'Private IP addresses cannot be checked for threat intelligence',
    };
  }

  return {
    isValid: true,
    version: ipVersion,
  };
}
