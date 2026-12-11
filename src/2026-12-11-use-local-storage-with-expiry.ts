/**
 * useLocalStorageWithExpiry - React hook for localStorage with automatic expiration.
 *
 * Stores values with a TTL (time-to-live). Expired values are automatically removed
 * and the hook returns the initial value.
 *
 * Useful for temporary preferences, cached API responses, or session-like data
 * that should not persist forever.
 *
 * @example
 * const [value, setValue, remove] = useLocalStorageWithExpiry('key', 'default', 1000 * 60 * 60); // 1 hour
 */

import { useCallback, useEffect, useState } from 'react';

interface StoredValue<T> {
  value: T;
  expiry: number;
}

export function useLocalStorageWithExpiry<T>(
  key: string,
  initialValue: T,
  ttlMs: number
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') return initialValue;

    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;

      const parsed: StoredValue<T> = JSON.parse(item);

      if (Date.now() > parsed.expiry) {
        window.localStorage.removeItem(key);
        return initialValue;
      }

      return parsed.value;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        const expiry = Date.now() + ttlMs;

        setStoredValue(valueToStore);

        if (typeof window !== 'undefined') {
          const data: StoredValue<T> = { value: valueToStore, expiry };
          window.localStorage.setItem(key, JSON.stringify(data));
        }
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue, ttlMs]
  );

  const remove = useCallback(() => {
    try {
      setStoredValue(initialValue);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  // Sync across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === key) {
        setStoredValue(readValue());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key, readValue]);

  return [storedValue, setValue, remove];
}

// ─── Usage example ───
/*
import { useLocalStorageWithExpiry } from './2026-12-11-use-local-storage-with-expiry';

function Banner() {
  const [dismissed, setDismissed] = useLocalStorageWithExpiry(
    'banner-dismissed',
    false,
    1000 * 60 * 60 * 24 // 24 hours
  );

  if (dismissed) return null;

  return (
    <div>
      <p>Temporary banner</p>
      <button onClick={() => setDismissed(true)}>Dismiss</button>
    </div>
  );
}
*/
