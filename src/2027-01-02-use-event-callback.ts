/**
 * React hook that returns a stable callback reference whose identity never changes,
 * but always calls the latest version of the provided function.
 *
 * This avoids unnecessary re-renders or effect re-runs when passing callbacks as props
 * or dependencies, while still accessing the freshest state/props.
 *
 * Requires React 16.8+ (hooks).
 *
 * @example
 * const handleClick = useEventCallback((event: React.MouseEvent) => {
 *   // always sees latest count without being in dependency array
 *   console.log(count);
 * });
 */
import { useCallback, useRef } from 'react';

export function useEventCallback<T extends (...args: any[]) => any>(fn: T): T {
  const ref = useRef<T>(fn);

  // Keep the ref up to date with the latest function
  ref.current = fn;

  return useCallback(
    ((...args: Parameters<T>) => {
      return ref.current(...args);
    }) as T,
    []
  );
}

// Usage example (in a React component)
/*
function Counter() {
  const [count, setCount] = useState(0);

  const onClick = useEventCallback(() => {
    setCount(c => c + 1);
    console.log('Current count:', count); // always latest
  });

  return <button onClick={onClick}>Count: {count}</button>;
}
*/
