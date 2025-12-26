import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../utils/renderWithProviders';
import { ResultCard } from '../../src/components/ThreatLookup/ResultCard';
import * as ThreatContext from '../../src/context/ThreatContext';
import { mockThreatResult, mockHighRiskResult } from '../mocks/mockData';

jest.mock('../../src/context/ThreatContext', () => ({
  ...jest.requireActual('../../src/context/ThreatContext'),
  useThreatContext: jest.fn(),
}));

const mockUseThreatContext = ThreatContext.useThreatContext as jest.Mock;

describe('ResultCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when no result', () => {
    mockUseThreatContext.mockReturnValue({
      state: { result: null, loadingState: 'idle', error: null, history: [] },
      lookup: jest.fn(),
      clearResult: jest.fn(),
      clearHistory: jest.fn(),
      selectFromHistory: jest.fn(),
    });

    const { container } = renderWithProviders(<ResultCard />);
    expect(container.firstChild).toBeNull();
  });

  it('displays IP address and hostname', () => {
    mockUseThreatContext.mockReturnValue({
      state: { result: mockThreatResult, loadingState: 'success', error: null, history: [] },
      lookup: jest.fn(),
      clearResult: jest.fn(),
      clearHistory: jest.fn(),
      selectFromHistory: jest.fn(),
    });

    renderWithProviders(<ResultCard />);

    expect(screen.getByText('8.8.8.8')).toBeInTheDocument();
    expect(screen.getByText('dns.google')).toBeInTheDocument();
  });

  it('displays country and ISP information', () => {
    mockUseThreatContext.mockReturnValue({
      state: { result: mockThreatResult, loadingState: 'success', error: null, history: [] },
      lookup: jest.fn(),
      clearResult: jest.fn(),
      clearHistory: jest.fn(),
      selectFromHistory: jest.fn(),
    });

    renderWithProviders(<ResultCard />);

    expect(screen.getByText(/United States of America/)).toBeInTheDocument();
    expect(screen.getByText('Google LLC')).toBeInTheDocument();
  });

  it('shows VPN/Proxy/Tor badges when detected', () => {
    mockUseThreatContext.mockReturnValue({
      state: { result: mockHighRiskResult, loadingState: 'success', error: null, history: [] },
      lookup: jest.fn(),
      clearResult: jest.fn(),
      clearHistory: jest.fn(),
      selectFromHistory: jest.fn(),
    });

    renderWithProviders(<ResultCard />);

    expect(screen.getByText('VPN Detected')).toBeInTheDocument();
    expect(screen.getByText('Proxy Detected')).toBeInTheDocument();
    expect(screen.getByText('Tor Exit Node')).toBeInTheDocument();
  });

  it('shows "No VPN/Proxy/Tor Detected" badge for safe IP', () => {
    mockUseThreatContext.mockReturnValue({
      state: { result: mockThreatResult, loadingState: 'success', error: null, history: [] },
      lookup: jest.fn(),
      clearResult: jest.fn(),
      clearHistory: jest.fn(),
      selectFromHistory: jest.fn(),
    });

    renderWithProviders(<ResultCard />);

    expect(screen.getByText('No VPN/Proxy/Tor Detected')).toBeInTheDocument();
  });

  it('displays risk indicator with correct score', () => {
    mockUseThreatContext.mockReturnValue({
      state: { result: mockHighRiskResult, loadingState: 'success', error: null, history: [] },
      lookup: jest.fn(),
      clearResult: jest.fn(),
      clearHistory: jest.fn(),
      selectFromHistory: jest.fn(),
    });

    renderWithProviders(<ResultCard />);

    expect(screen.getAllByText('97').length).toBeGreaterThan(0);
    expect(screen.getByText('Critical Risk')).toBeInTheDocument();
  });

  it('displays data source status', () => {
    mockUseThreatContext.mockReturnValue({
      state: { result: mockThreatResult, loadingState: 'success', error: null, history: [] },
      lookup: jest.fn(),
      clearResult: jest.fn(),
      clearHistory: jest.fn(),
      selectFromHistory: jest.fn(),
    });

    renderWithProviders(<ResultCard />);

    expect(screen.getByText(/AbuseIPDB: success/)).toBeInTheDocument();
    expect(screen.getByText(/IPQualityScore: success/)).toBeInTheDocument();
  });
});
