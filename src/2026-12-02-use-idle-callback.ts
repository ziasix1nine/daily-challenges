/**
 * Custom React hook that schedules a callback using requestIdleCallback when available,
 * falling back to setTimeout. Useful for deferring non-critical work.
 *
 * @example
 * useIdleCallback(() => {
 *   // Heavy computation or analytics that can wait
 *   console.log('Running in idle time');
 * }, { timeout: 2000 });
 */
import { useEffect, useRef } from 'react';

interface IdleCallbackOptions {
  /** Maximum time to wait before forcing the callback (ms). Default: 1000 */
  timeout?: number;
  /** Whether to run only once. Default: false */
  once?: boolean;
}

type IdleDeadline = {
  didTimeout: boolean;
  timeRemaining: () => number;
};

export function useIdleCallback(
  callback: (deadline: IdleDeadline) => void,
  options: IdleCallbackOptions = {}
): void {
  const { timeout = 1000, once = false } = options;
  const callbackRef = useRef(callback);
  const hasRunRef = useRef(false);

  // Keep the latest callback
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (once && hasRunRef.current) return;

    let id: number;
    let fallbackId: ReturnType<typeof setTimeout> | undefined;

    const run = (deadline: IdleDeadline) => {
      if (once) hasRunRef.current = true;
      callbackRef.current(deadline);
    };

    if (typeof requestIdleCallback === 'function') {
      id = requestIdleCallback(run, { timeout });
    } else {
      // Fallback for environments without requestIdleCallback
      fallbackId = setTimeout(() => {
        run({
          didTimeout: true,
          timeRemaining: () => 0,
        });
      }, timeout);
    }

    return () => {
      if (typeof cancelIdleCallback === 'function' && id !== undefined) {
        cancelIdleCallback(id);
      }
      if (fallbackId !== undefined) {
        clearTimeout(fallbackId);
      }
    };
  }, [timeout, once]);
}

// Usage example:
// function Analytics() {
//   useIdleCallback(() => {
//     // Send non-critical analytics
//     navigator.sendBeacon('/analytics', JSON.stringify({ event: 'pageview' }));
//   }, { timeout: 3000, once: true });
//
//   return null;
// }
