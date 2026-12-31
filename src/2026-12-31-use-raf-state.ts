/**
 * useRafState
 *
 * A React hook that behaves like useState but batches and applies updates
 * inside a requestAnimationFrame callback. Useful for high-frequency updates
 * (e.g. mouse position, scroll, animation) that would otherwise cause
 * excessive re-renders.
 *
 * @example
 * ```tsx
 * function MouseTracker() {
 *   const [pos, setPos] = useRafState({ x: 0, y: 0 });
 *
 *   useEffect(() => {
 *     const handler = (e: MouseEvent) => {
 *       setPos({ x: e.clientX, y: e.clientY });
 *     };
 *     window.addEventListener('mousemove', handler);
 *     return () => window.removeEventListener('mousemove', handler);
 *   }, [setPos]);
 *
 *   return <div>Mouse: {pos.x}, {pos.y}</div>;
 * }
 * ```
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export function useRafState<T>(initialState: T | (() => T)): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(initialState);
  const frameRef = useRef<number | null>(null);
  const pendingRef = useRef<T | ((prev: T) => T) | null>(null);

  const setRafState = useCallback((value: T | ((prev: T) => T)) => {
    pendingRef.current = value;

    if (frameRef.current !== null) return;

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const pending = pendingRef.current;
      pendingRef.current = null;

      if (pending !== null) {
        setState(prev =>
          typeof pending === 'function'
            ? (pending as (prev: T) => T)(prev)
            : pending
        );
      }
    });
  }, []);

  // Cleanup pending animation frame on unmount
  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return [state, setRafState];
}

// Usage example:
// const [scrollY, setScrollY] = useRafState(0);
// window.addEventListener('scroll', () => setScrollY(window.scrollY));
