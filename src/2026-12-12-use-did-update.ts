/**
 * useDidUpdate - A React hook that runs a callback only on updates (not on initial mount).
 *
 * Useful when you want to react to dependency changes but skip the first render.
 *
 * @example
 * useDidUpdate(() => {
 *   console.log('value changed to', value);
 * }, [value]);
 */
import { useEffect, useRef } from 'react';

export function useDidUpdate(
  effect: () => void | (() => void),
  deps: readonly unknown[]
): void {
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    return effect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// Usage example:
// function Counter() {
//   const [count, setCount] = useState(0);
//
//   useDidUpdate(() => {
//     document.title = `Count is ${count}`;
//   }, [count]);
//
//   return <button onClick={() => setCount(c => c + 1)}>Increment</button>;
// }
