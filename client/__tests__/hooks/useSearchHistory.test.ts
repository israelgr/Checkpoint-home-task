import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { ThreatProvider } from '../../src/context/ThreatContext';
import { useSearchHistory } from '../../src/hooks/useSearchHistory';
import { mockSearchHistory } from '../mocks/mockData';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  React.createElement(ThreatProvider, null, children)
);

describe('useSearchHistory', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should return empty history initially', () => {
    const { result } = renderHook(() => useSearchHistory(), { wrapper });

    expect(result.current.history).toEqual([]);
    expect(result.current.hasHistory).toBe(false);
  });

  it('should load history from localStorage', () => {
    localStorage.setItem('threat_intel_history', JSON.stringify(mockSearchHistory));

    const { result } = renderHook(() => useSearchHistory(), { wrapper });

    expect(result.current.history).toEqual(mockSearchHistory);
    expect(result.current.hasHistory).toBe(true);
  });

  it('should clear history', () => {
    localStorage.setItem('threat_intel_history', JSON.stringify(mockSearchHistory));

    const { result } = renderHook(() => useSearchHistory(), { wrapper });

    expect(result.current.hasHistory).toBe(true);

    act(() => {
      result.current.clearHistory();
    });

    expect(result.current.history).toEqual([]);
    expect(result.current.hasHistory).toBe(false);
  });
});
