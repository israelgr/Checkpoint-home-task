import React from 'react';
import { Card, Button, Badge } from '../ui';
import { useSearchHistory } from '../../hooks/useSearchHistory';
import { getRiskConfig } from '../../utils/riskLevel';
import type { SearchHistoryEntry } from '../../types';

export function SearchHistory() {
  const { history, hasHistory, clearHistory, selectFromHistory } = useSearchHistory();

  if (!hasHistory) return null;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
              clipRule="evenodd"
            />
          </svg>
          Recent Searches
        </h3>
        <Button variant="ghost" size="sm" onClick={clearHistory}>
          Clear
        </Button>
      </div>

      <ul className="divide-y divide-gray-100 dark:divide-gray-700">
        {history.map((entry) => (
          <HistoryItem key={entry.id} entry={entry} onSelect={selectFromHistory} />
        ))}
      </ul>
    </Card>
  );
}

function HistoryItem({
  entry,
  onSelect,
}: {
  entry: SearchHistoryEntry;
  onSelect: (entry: SearchHistoryEntry) => void;
}) {
  const riskConfig = getRiskConfig(entry.riskLevel);
  const formattedTime = new Date(entry.timestamp).toLocaleString();

  const handleClick = () => {
    onSelect(entry);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(entry);
    }
  };

  const badgeVariant =
    entry.riskLevel === 'low'
      ? 'success'
      : entry.riskLevel === 'critical'
        ? 'danger'
        : 'warning';

  return (
    <li className="py-3">
      <button
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="w-full flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg p-2 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-gray-900 dark:text-white">{entry.ip}</span>
          <Badge variant={badgeVariant}>{riskConfig.label}</Badge>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">{formattedTime}</span>
      </button>
    </li>
  );
}
