/**
 * useSearchParam
 *
 * A React hook that reads and updates a single URL search parameter.
 * Changes are reflected in the browser history (replace by default, or push).
 *
 * @example
 * ```tsx
 * function SearchBox() {
 *   const [query, setQuery] = useSearchParam('q', '');
 *
 *   return (
 *     <input
 *       value={query}
 *       onChange={(e) => setQuery(e.target.value)}
 *       placeholder="Search..."
 *     />
 *   );
 * }
 * ```
 */

import { useCallback, useEffect, useState } from 'react';

export interface UseSearchParamOptions {
  /** Use history.pushState instead of replaceState. Default: false */
  push?: boolean;
  /** Debounce delay in ms before updating the URL. Default: 0 */
  debounce?: number;
}

export function useSearchParam(
  key: string,
  defaultValue: string = '',
  options: UseSearchParamOptions = {}
): [string, (value: string) => void] {
  const { push = false, debounce = 0 } = options;

  const getValue = useCallback((): string => {
    if (typeof window === 'undefined') return defaultValue;
    const params = new URLSearchParams(window.location.search);
    return params.get(key) ?? defaultValue;
  }, [key, defaultValue]);

  const [value, setValue] = useState<string>(getValue);

  // Keep local state in sync with external URL changes (back/forward)
  useEffect(() => {
    const onPopState = () => setValue(getValue());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [getValue]);

  const setParam = useCallback(
    (newValue: string) => {
      setValue(newValue);

      const update = () => {
        if (typeof window === 'undefined') return;

        const url = new URL(window.location.href);
        if (newValue === '' || newValue === defaultValue) {
          url.searchParams.delete(key);
        } else {
          url.searchParams.set(key, newValue);
        }

        const method = push ? 'pushState' : 'replaceState';
        window.history[method](null, '', url.toString());
      };

      if (debounce > 0) {
        const timer = setTimeout(update, debounce);
        return () => clearTimeout(timer);
      } else {
        update();
      }
    },
    [key, defaultValue, push, debounce]
  );

  return [value, setParam];
}

// Usage example:
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  // const [page, setPage] = useSearchParam('page', '1');
  // setPage('2'); // updates ?page=2 in the URL
}
