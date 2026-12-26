/**
 * useUnmount
 *
 * Runs a callback exactly once when the component unmounts.
 * Useful for cleanup that shouldn't run on every dependency change.
 *
 * @example
 * useUnmount(() => {
 *   analytics.track('page_left');
 *   cancelPendingRequests();
 * });
 */
import { useEffect, useRef } from 'react';

export function useUnmount(callback: () => void): void {
  const callbackRef = useRef(callback);

  // Keep the latest callback without re-subscribing
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    return () => {
      callbackRef.current();
    };
  }, []);
}

// Usage example:
// function Editor() {
//   useUnmount(() => {
//     console.log('Editor unmounted – saving draft');
//   });
//   return <div>Editor</div>;
// }
