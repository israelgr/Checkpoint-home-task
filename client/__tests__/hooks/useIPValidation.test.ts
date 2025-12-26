import { renderHook, act } from '@testing-library/react';
import { useIPValidation } from '../../src/hooks/useIPValidation';

describe('useIPValidation', () => {
  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useIPValidation());

    expect(result.current.value).toBe('');
    expect(result.current.isValid).toBe(false);
    expect(result.current.isTouched).toBe(false);
    expect(result.current.errorMessage).toBeNull();
  });

  it('should validate correct IPv4 address', () => {
    const { result } = renderHook(() => useIPValidation());

    act(() => {
      result.current.handleChange('8.8.8.8');
    });

    expect(result.current.value).toBe('8.8.8.8');
    expect(result.current.isValid).toBe(true);
    expect(result.current.isTouched).toBe(true);
    expect(result.current.errorMessage).toBeNull();
  });

  it('should validate correct IPv6 address', () => {
    const { result } = renderHook(() => useIPValidation());

    act(() => {
      result.current.handleChange('2001:4860:4860::8888');
    });

    expect(result.current.isValid).toBe(true);
    expect(result.current.errorMessage).toBeNull();
  });

  it('should show error for invalid IP', () => {
    const { result } = renderHook(() => useIPValidation());

    act(() => {
      result.current.handleChange('invalid-ip');
    });

    expect(result.current.isValid).toBe(false);
    expect(result.current.errorMessage).toBe('Please enter a valid IPv4 or IPv6 address');
  });

  it('should reset state correctly', () => {
    const { result } = renderHook(() => useIPValidation());

    act(() => {
      result.current.handleChange('8.8.8.8');
    });

    expect(result.current.value).toBe('8.8.8.8');
    expect(result.current.isTouched).toBe(true);

    act(() => {
      result.current.reset();
    });

    expect(result.current.value).toBe('');
    expect(result.current.isTouched).toBe(false);
    expect(result.current.isValid).toBe(false);
  });

  it('should set IP directly', () => {
    const { result } = renderHook(() => useIPValidation());

    act(() => {
      result.current.setIP('1.1.1.1');
    });

    expect(result.current.value).toBe('1.1.1.1');
    expect(result.current.isValid).toBe(true);
    expect(result.current.isTouched).toBe(true);
  });
});
