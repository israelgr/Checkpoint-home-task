import React from 'react';
import { render, screen } from '@testing-library/react';
import { RiskIndicator } from '../../src/components/ThreatLookup/RiskIndicator';

describe('RiskIndicator', () => {
  it('displays the correct score', () => {
    render(<RiskIndicator score={75} level="high" />);
    expect(screen.getByText('75')).toBeInTheDocument();
  });

  it('shows Low Risk label for low level', () => {
    render(<RiskIndicator score={20} level="low" />);
    expect(screen.getByText('Low Risk')).toBeInTheDocument();
  });

  it('shows Medium Risk label for medium level', () => {
    render(<RiskIndicator score={35} level="medium" />);
    expect(screen.getByText('Medium Risk')).toBeInTheDocument();
  });

  it('shows High Risk label for high level', () => {
    render(<RiskIndicator score={65} level="high" />);
    expect(screen.getByText('High Risk')).toBeInTheDocument();
  });

  it('shows Critical Risk label for critical level', () => {
    render(<RiskIndicator score={95} level="critical" />);
    expect(screen.getByText('Critical Risk')).toBeInTheDocument();
  });

  it('renders different sizes', () => {
    const { rerender } = render(<RiskIndicator score={50} level="medium" size="sm" />);
    expect(screen.getByText('50')).toBeInTheDocument();

    rerender(<RiskIndicator score={50} level="medium" size="lg" />);
    expect(screen.getByText('50')).toBeInTheDocument();
  });
});
