import { useState, useCallback, useMemo } from 'react';
import { validateIPAddress } from '../utils/ipValidation';

export function useIPValidation() {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);

  const validation = useMemo(() => {
    if (!touched || value === '') {
      return { isValid: false, errorMessage: null };
    }
    return validateIPAddress(value);
  }, [value, touched]);

  const handleChange = useCallback((newValue: string) => {
    setValue(newValue);
    if (!touched) {
      setTouched(true);
    }
  }, [touched]);

  const reset = useCallback(() => {
    setValue('');
    setTouched(false);
  }, []);

  const setIP = useCallback((ip: string) => {
    setValue(ip);
    setTouched(true);
  }, []);

  return {
    value,
    isValid: validation.isValid,
    errorMessage: touched && value !== '' ? validation.errorMessage : null,
    isTouched: touched,
    handleChange,
    reset,
    setIP,
  };
}
