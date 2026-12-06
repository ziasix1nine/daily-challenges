import { useEffect, useLayoutEffect } from 'react';

/**
 * useIsomorphicLayoutEffect
 *
 * A drop-in replacement for `useLayoutEffect` that falls back to `useEffect`
 * when running on the server (where `window` is undefined).
 *
 * This prevents the common React SSR warning:
 * "useLayoutEffect does nothing on the server"
 * while still giving you the correct timing (before paint) on the client.
 *
 * @example
 * ```tsx
 * import { useIsomorphicLayoutEffect } from './2026-12-06-use-isomorphic-layout-effect';
 *
 * function Component() {
 *   useIsomorphicLayoutEffect(() => {
 *     // Safe to read layout / DOM measurements here
 *     const rect = ref.current?.getBoundingClientRect();
 *     setWidth(rect?.width ?? 0);
 *   }, []);
 *
 *   return <div ref={ref} />;
 * }
 * ```
 */
export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Usage example
if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') {
  console.log(
    'useIsomorphicLayoutEffect ready — use it in place of useLayoutEffect for SSR-safe code'
  );
}
