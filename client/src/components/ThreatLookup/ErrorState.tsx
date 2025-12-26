import { Alert, Button } from '../ui';
import { useThreatLookup } from '../../hooks/useThreatLookup';

export function ErrorState() {
  const { error, clearResult } = useThreatLookup();

  if (!error) return null;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Alert variant="error" onDismiss={clearResult}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-medium">Analysis Failed</h3>
            <p className="text-sm mt-1">{error}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={clearResult}>
            Try Again
          </Button>
        </div>
      </Alert>
    </div>
  );
}
