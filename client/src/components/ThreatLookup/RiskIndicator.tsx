import { getRiskConfig, getRiskColor } from '../../utils/riskLevel';
import type { RiskLevel } from '../../types';

interface RiskIndicatorProps {
  score: number;
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskIndicator({ score, level, size = 'md' }: RiskIndicatorProps) {
  const config = getRiskConfig(level);
  const color = getRiskColor(level);

  const sizes = {
    sm: { container: 'w-16 h-16', text: 'text-lg', label: 'text-xs' },
    md: { container: 'w-24 h-24', text: 'text-2xl', label: 'text-sm' },
    lg: { container: 'w-32 h-32', text: 'text-3xl', label: 'text-base' },
  };

  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${sizes[size].container}`}>
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${sizes[size].text}`} style={{ color }}>
            {score}
          </span>
        </div>
      </div>
      <div
        className={`mt-2 px-3 py-1 rounded-full ${config.bgColor} ${config.color} ${sizes[size].label} font-medium`}
      >
        {config.label}
      </div>
    </div>
  );
}
