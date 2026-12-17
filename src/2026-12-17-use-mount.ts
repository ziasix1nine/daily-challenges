/**
 * Custom React hook that runs a callback only once, on component mount.
 *
 * Useful for initialization logic that should not re-run on updates.
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   useMount(() => {
 *     console.log('Component mounted');
 *     // fetch initial data, set up listeners, etc.
 *   });
 *
 *   return <div>Hello</div>;
 * }
 * ```
 */
import { useEffect } from 'react';

export function useMount(callback: () => void | (() => void)): void {
  useEffect(() => {
    const cleanup = callback();
    return typeof cleanup === 'function' ? cleanup : undefined;
  }, []); // empty deps: only on mount
}

// Usage example
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // Example (would be used inside a component):
  // useMount(() => {
  //   console.log('Mounted!');
  //   return () => console.log('Unmounted');
  // });
}
