import { Card, Spinner } from '../ui';

export function LoadingState() {
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <div className="flex flex-col items-center py-12">
        <Spinner size="lg" />
        <p className="mt-4 text-gray-600 dark:text-gray-300">Analyzing IP address...</p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Querying threat intelligence databases
        </p>
      </div>
    </Card>
  );
}
