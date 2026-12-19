/**
 * useLatest
 * 
 * Returns a ref that always holds the latest value.
 * Useful for accessing the current value of props, state, or callbacks
 * inside event handlers, effects, or async functions without adding them
 * to dependency arrays (avoiding stale closures).
 * 
 * @example
 * const latestCallback = useLatest(onClick);
 * useEffect(() => {
 *   const handler = () => latestCallback.current();
 *   window.addEventListener('click', handler);
 *   return () => window.removeEventListener('click', handler);
 * }, []); // no dependency on onClick
 */

import { useRef, useEffect } from 'react';

export function useLatest<T>(value: T): { readonly current: T } {
  const ref = useRef(value);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref;
}

// Usage example
/*
function SearchInput({ onSearch }: { onSearch: (q: string) => void }) {
  const latestOnSearch = useLatest(onSearch);

  useEffect(() => {
    const timer = setTimeout(() => {
      latestOnSearch.current('debounced query');
    }, 300);
    return () => clearTimeout(timer);
  }, []); // safe, always calls latest onSearch
}
*/
