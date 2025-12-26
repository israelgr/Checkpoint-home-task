import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import type { ThreatIntelligenceResult, SearchHistoryEntry } from '../types';
import { lookupIP, ApiError } from '../services/api';
import { getFromStorage, setToStorage, removeFromStorage } from '../utils/localStorage';

const HISTORY_KEY = 'threat_intel_history';
const MAX_HISTORY = 10;

type LoadingState = 'idle' | 'loading' | 'success' | 'error';

interface ThreatState {
  result: ThreatIntelligenceResult | null;
  loadingState: LoadingState;
  error: string | null;
  history: SearchHistoryEntry[];
  lastSearchedIP: string | null;
}

type ThreatAction =
  | { type: 'LOOKUP_START'; payload: string }
  | { type: 'LOOKUP_SUCCESS'; payload: ThreatIntelligenceResult }
  | { type: 'LOOKUP_ERROR'; payload: string }
  | { type: 'CLEAR_RESULT' }
  | { type: 'SET_HISTORY'; payload: SearchHistoryEntry[] }
  | { type: 'CLEAR_HISTORY' };

const initialState: ThreatState = {
  result: null,
  loadingState: 'idle',
  error: null,
  history: [],
  lastSearchedIP: null,
};

function threatReducer(state: ThreatState, action: ThreatAction): ThreatState {
  switch (action.type) {
    case 'LOOKUP_START':
      return { ...state, loadingState: 'loading', error: null, lastSearchedIP: action.payload };
    case 'LOOKUP_SUCCESS':
      return { ...state, loadingState: 'success', result: action.payload, error: null };
    case 'LOOKUP_ERROR':
      return { ...state, loadingState: 'error', error: action.payload, result: null };
    case 'CLEAR_RESULT':
      return { ...state, result: null, loadingState: 'idle', error: null, lastSearchedIP: null };
    case 'SET_HISTORY':
      return { ...state, history: action.payload };
    case 'CLEAR_HISTORY':
      return { ...state, history: [] };
    default:
      return state;
  }
}

interface ThreatContextValue {
  state: ThreatState;
  lookup: (ip: string) => Promise<void>;
  clearResult: () => void;
  clearHistory: () => void;
  selectFromHistory: (entry: SearchHistoryEntry) => void;
}

const ThreatContext = createContext<ThreatContextValue | undefined>(undefined);

export function ThreatProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(threatReducer, initialState);

  useEffect(() => {
    const stored = getFromStorage<SearchHistoryEntry[]>(HISTORY_KEY);
    if (stored) {
      dispatch({ type: 'SET_HISTORY', payload: stored });
    }
  }, []);

  const addToHistory = useCallback((result: ThreatIntelligenceResult) => {
    const entry: SearchHistoryEntry = {
      id: crypto.randomUUID(),
      ip: result.ip,
      timestamp: new Date().toISOString(),
      riskLevel: result.riskLevel,
      threatScore: result.threatScore,
    };

    const stored = getFromStorage<SearchHistoryEntry[]>(HISTORY_KEY) || [];
    const filtered = stored.filter((item) => item.ip !== result.ip);
    const updated = [entry, ...filtered].slice(0, MAX_HISTORY);

    setToStorage(HISTORY_KEY, updated);
    dispatch({ type: 'SET_HISTORY', payload: updated });
  }, []);

  const lookup = useCallback(
    async (ip: string) => {
      dispatch({ type: 'LOOKUP_START', payload: ip });

      try {
        const result = await lookupIP(ip);
        dispatch({ type: 'LOOKUP_SUCCESS', payload: result });
        addToHistory(result);
      } catch (error) {
        const message =
          error instanceof ApiError
            ? error.message
            : 'An unexpected error occurred. Please try again.';
        dispatch({ type: 'LOOKUP_ERROR', payload: message });
      }
    },
    [addToHistory]
  );

  const clearResult = useCallback(() => {
    dispatch({ type: 'CLEAR_RESULT' });
  }, []);

  const clearHistory = useCallback(() => {
    removeFromStorage(HISTORY_KEY);
    dispatch({ type: 'CLEAR_HISTORY' });
  }, []);

  const selectFromHistory = useCallback(
    (entry: SearchHistoryEntry) => {
      lookup(entry.ip);
    },
    [lookup]
  );

  return (
    <ThreatContext.Provider
      value={{ state, lookup, clearResult, clearHistory, selectFromHistory }}
    >
      {children}
    </ThreatContext.Provider>
  );
}

export function useThreatContext(): ThreatContextValue {
  const context = useContext(ThreatContext);
  if (!context) {
    throw new Error('useThreatContext must be used within ThreatProvider');
  }
  return context;
}
