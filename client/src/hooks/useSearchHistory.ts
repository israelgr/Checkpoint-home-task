import { useThreatContext } from '../context/ThreatContext';

export function useSearchHistory() {
  const { state, clearHistory, selectFromHistory } = useThreatContext();

  return {
    history: state.history,
    hasHistory: state.history.length > 0,
    clearHistory,
    selectFromHistory,
  };
}
