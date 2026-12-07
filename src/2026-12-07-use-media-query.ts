/**
 * React hook that tracks whether a media query matches.
 *
 * SSR-safe: returns false on server, updates on client.
 *
 * @param {string} query - Media query string, e.g. '(min-width: 768px)'
 * @returns {boolean} Whether the media query currently matches
 *
 * @example
 * function Component() {
 *   const isMobile = useMediaQuery('(max-width: 767px)');
 *   return <div>{isMobile ? 'Mobile' : 'Desktop'}</div>;
 * }
 */
import { useState, useEffect } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQueryList = window.matchMedia(query);
    const listener = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    // Initial check
    setMatches(mediaQueryList.matches);

    // Modern browsers
    if (mediaQueryList.addEventListener) {
      mediaQueryList.addEventListener('change', listener);
      return () => mediaQueryList.removeEventListener('change', listener);
    }
    // Fallback for older browsers
    mediaQueryList.addListener(listener);
    return () => mediaQueryList.removeListener(listener);
  }, [query]);

  return matches;
}

// Usage example:
// const isDark = useMediaQuery('(prefers-color-scheme: dark)');
