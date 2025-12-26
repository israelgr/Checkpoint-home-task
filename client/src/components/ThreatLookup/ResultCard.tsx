import { Card, CardHeader, CardBody, Badge } from '../ui';
import { RiskIndicator } from './RiskIndicator';
import { useThreatLookup } from '../../hooks/useThreatLookup';

export function ResultCard() {
  const { result } = useThreatLookup();

  if (!result) return null;

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">{result.ip}</h2>
            {result.hostname && (
              <p className="text-gray-600 dark:text-gray-400 mt-1">{result.hostname}</p>
            )}
          </div>
          <RiskIndicator score={result.threatScore} level={result.riskLevel} />
        </div>
      </CardHeader>

      <CardBody>
        {/* Partial Data Warning */}
        {(result.dataSources.abuseipdb.status !== 'success' ||
          result.dataSources.ipqualityscore.status !== 'success') && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg mb-4 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200">
            <p className="text-sm font-medium">
              Partial data available
            </p>
            <p className="text-xs mt-1">
              {result.dataSources.abuseipdb.status !== 'success' &&
                `AbuseIPDB: ${result.dataSources.abuseipdb.error || result.dataSources.abuseipdb.status}. `}
              {result.dataSources.ipqualityscore.status !== 'success' &&
                `IPQualityScore: ${result.dataSources.ipqualityscore.error || result.dataSources.ipqualityscore.status}.`}
            </p>
          </div>
        )}

        {/* Detection Badges */}
        <div className="flex flex-wrap gap-2 mb-6">
          {result.isVpn && <Badge variant="warning">VPN Detected</Badge>}
          {result.isProxy && <Badge variant="warning">Proxy Detected</Badge>}
          {result.isTor && <Badge variant="danger">Tor Exit Node</Badge>}
          {!result.isVpn && !result.isProxy && !result.isTor && (
            <Badge variant="success">No VPN/Proxy/Tor Detected</Badge>
          )}
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <InfoItem label="Country" value={`${result.country} (${result.countryCode})`} />
          <InfoItem label="ISP" value={result.isp} />
          <InfoItem label="Abuse Score" value={`${result.abuseScore}/100`} />
          <InfoItem label="Total Reports" value={result.totalReports.toString()} />
        </div>

        {/* Score Breakdown */}
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Score Breakdown</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ScoreBar label="Abuse Score" value={result.abuseScore} source="AbuseIPDB" />
            <ScoreBar label="Fraud Score" value={result.fraudScore} source="IPQualityScore" />
            <ScoreBar label="Threat Score" value={result.threatScore} source="Combined" highlight />
          </div>
        </div>

        {/* Recent Reports */}
        {result.recentReports.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Recent Reports</h3>
            <div className="space-y-2">
              {result.recentReports.map((report, index) => (
                <div
                  key={index}
                  className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm"
                >
                  <div className="flex justify-between text-gray-500 dark:text-gray-400 mb-1">
                    <span>{new Date(report.reportedAt).toLocaleDateString()}</span>
                    <span>{report.reporterCountryCode}</span>
                  </div>
                  {report.comment && (
                    <p className="text-gray-700 dark:text-gray-300">{report.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data Source Status */}
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <SourceStatus
              name="AbuseIPDB"
              status={result.dataSources.abuseipdb.status}
              time={result.dataSources.abuseipdb.responseTime}
            />
            <SourceStatus
              name="IPQualityScore"
              status={result.dataSources.ipqualityscore.status}
              time={result.dataSources.ipqualityscore.responseTime}
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">{value}</p>
    </div>
  );
}

function ScoreBar({
  label,
  value,
  source,
  highlight = false,
}: {
  label: string;
  value: number;
  source: string;
  highlight?: boolean;
}) {
  const getBarColor = (v: number): string => {
    if (v >= 80) return 'bg-red-500';
    if (v >= 50) return 'bg-orange-500';
    if (v >= 25) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className={highlight ? 'bg-white dark:bg-gray-600 rounded-lg p-2' : ''}>
      <div className="flex justify-between text-xs mb-1">
        <span className="font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-gray-500 dark:text-gray-400">{source}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
          <div
            className={`h-full ${getBarColor(value)} transition-all duration-500`}
            style={{ width: `${value}%` }}
          />
        </div>
        <span className="text-sm font-semibold text-gray-900 dark:text-white w-8">{value}</span>
      </div>
    </div>
  );
}

function SourceStatus({
  name,
  status,
  time,
}: {
  name: string;
  status: string;
  time: number;
}) {
  const statusColors: Record<string, string> = {
    success: 'text-green-600',
    error: 'text-red-600',
    rate_limited: 'text-yellow-600',
    timeout: 'text-orange-600',
  };

  return (
    <span className={statusColors[status] || 'text-gray-500'}>
      {name}: {status} ({time}ms)
    </span>
  );
}
