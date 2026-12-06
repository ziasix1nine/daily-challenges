import { useCallback, useState } from 'react';

/**
 * useForceUpdate
 *
 * Returns a stable function that forces a component re-render when called.
 *
 * Useful when you need to trigger a re-render imperatively (e.g. after mutating
 * a ref, calling a non-React API, or when external state changes that React
 * cannot automatically detect).
 *
 * The returned function is memoized and has a stable identity.
 *
 * @example
 * ```tsx
 * import { useForceUpdate } from './2026-12-06-use-force-update';
 *
 * function Component() {
 *   const forceUpdate = useForceUpdate();
 *   const ref = useRef(0);
 *
 *   const increment = () => {
 *     ref.current += 1;
 *     forceUpdate(); // re-render so the UI reflects the new value
 *   };
 *
 *   return (
 *     <div>
 *       <p>Count: {ref.current}</p>
 *       <button onClick={increment}>Increment</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useForceUpdate(): () => void {
  const [, setState] = useState<Record<string, never>>({});

  return useCallback(() => {
    setState({});
  }, []);
}

// Usage example
if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') {
  console.log(
    'useForceUpdate ready — call the returned function to force a re-render'
  );
}
