import React, { useCallback, useEffect, FormEvent } from 'react';
import { Button, Input } from '../ui';
import { useIPValidation } from '../../hooks/useIPValidation';
import { useThreatLookup } from '../../hooks/useThreatLookup';

export function IPSearchForm() {
  const { value, isValid, errorMessage, handleChange, reset } = useIPValidation();
  const { lookup, isLoading, clearResult, lastSearchedIP } = useThreatLookup();

  useEffect(() => {
    if (lastSearchedIP && lastSearchedIP !== value) {
      handleChange(lastSearchedIP);
    }
  }, [lastSearchedIP]);

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (isValid && !isLoading) {
        lookup(value);
      }
    },
    [isValid, isLoading, lookup, value]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleChange(e.target.value);
    },
    [handleChange]
  );

  const handleClear = useCallback(() => {
    reset();
    clearResult();
  }, [reset, clearResult]);

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Input
            type="text"
            placeholder="Enter IP address (e.g., 8.8.8.8)"
            value={value}
            onChange={handleInputChange}
            error={errorMessage}
            disabled={isLoading}
            aria-label="IP Address"
          />
          {value && !isLoading && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              aria-label="Clear input"
            >
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          )}
        </div>
        <Button
          type="submit"
          disabled={!isValid || isLoading}
          isLoading={isLoading}
          className="sm:w-auto w-full"
        >
          {isLoading ? 'Analyzing...' : 'Analyze IP'}
        </Button>
      </div>
    </form>
  );
}
