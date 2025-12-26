import type { RiskLevel } from '../types';

export interface RiskLevelConfig {
  level: RiskLevel;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const RISK_CONFIGS: Record<RiskLevel, RiskLevelConfig> = {
  low: {
    level: 'low',
    label: 'Low Risk',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-500',
  },
  medium: {
    level: 'medium',
    label: 'Medium Risk',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100',
    borderColor: 'border-yellow-500',
  },
  high: {
    level: 'high',
    label: 'High Risk',
    color: 'text-orange-700',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-500',
  },
  critical: {
    level: 'critical',
    label: 'Critical Risk',
    color: 'text-red-700',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-500',
  },
};

export function getRiskConfig(level: RiskLevel): RiskLevelConfig {
  return RISK_CONFIGS[level];
}

export function getRiskColor(level: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    low: '#22c55e',
    medium: '#eab308',
    high: '#f97316',
    critical: '#ef4444',
  };
  return colors[level];
}
