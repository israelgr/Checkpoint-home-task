import { useThreatContext } from '../context/ThreatContext';

export function useThreatLookup() {
  const { state, lookup, clearResult, clearHistory, selectFromHistory } = useThreatContext();

  return {
    result: state.result,
    isLoading: state.loadingState === 'loading',
    isSuccess: state.loadingState === 'success',
    isError: state.loadingState === 'error',
    isIdle: state.loadingState === 'idle',
    error: state.error,
    history: state.history,
    hasHistory: state.history.length > 0,
    lastSearchedIP: state.lastSearchedIP,
    lookup,
    clearResult,
    clearHistory,
    selectFromHistory,
  };
}
