import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { ThreatProvider } from '../../src/context/ThreatContext';

function AllProviders({ children }: { children: React.ReactNode }) {
  return <ThreatProvider>{children}</ThreatProvider>;
}

export function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export * from '@testing-library/react';
