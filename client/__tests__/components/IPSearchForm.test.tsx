import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../utils/renderWithProviders';
import { IPSearchForm } from '../../src/components/ThreatLookup/IPSearchForm';

describe('IPSearchForm', () => {
  it('renders the search input and button', () => {
    renderWithProviders(<IPSearchForm />);

    expect(screen.getByRole('textbox', { name: /ip address/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /analyze/i })).toBeInTheDocument();
  });

  it('shows validation error for invalid IP', async () => {
    const user = userEvent.setup();
    renderWithProviders(<IPSearchForm />);

    const input = screen.getByRole('textbox', { name: /ip address/i });
    await user.type(input, 'invalid-ip');

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid/i)).toBeInTheDocument();
    });
  });

  it('enables submit button for valid IP', async () => {
    const user = userEvent.setup();
    renderWithProviders(<IPSearchForm />);

    const input = screen.getByRole('textbox', { name: /ip address/i });
    const button = screen.getByRole('button', { name: /analyze/i });

    expect(button).toBeDisabled();

    await user.type(input, '8.8.8.8');

    await waitFor(() => {
      expect(button).not.toBeDisabled();
    });
  });

  it('shows clear button when input has value', async () => {
    const user = userEvent.setup();
    renderWithProviders(<IPSearchForm />);

    const input = screen.getByRole('textbox', { name: /ip address/i });

    expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument();

    await user.type(input, '8.8.8.8');

    expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument();
  });

  it('clears input when clear button is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<IPSearchForm />);

    const input = screen.getByRole('textbox', { name: /ip address/i });
    await user.type(input, '8.8.8.8');

    const clearButton = screen.getByRole('button', { name: /clear/i });
    await user.click(clearButton);

    await waitFor(() => {
      expect(input).toHaveValue('');
    });
  });
});
