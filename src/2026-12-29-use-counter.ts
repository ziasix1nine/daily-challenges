/**
 * Custom React hook for managing a counter with common operations.
 *
 * Useful for pagination, quantity selectors, score tracking, etc.
 *
 * @example
 * ```tsx
 * function QuantitySelector() {
 *   const { count, increment, decrement, reset, set } = useCounter(1, { min: 1, max: 10 });
 *
 *   return (
 *     <div>
 *       <button onClick={decrement} disabled={count <= 1}>−</button>
 *       <span>{count}</span>
 *       <button onClick={increment} disabled={count >= 10}>+</button>
 *       <button onClick={reset}>Reset</button>
 *     </div>
 *   );
 * }
 * ```
 */
import { useCallback, useState } from 'react';

export interface UseCounterOptions {
  /** Minimum allowed value (inclusive). Default: -Infinity */
  min?: number;
  /** Maximum allowed value (inclusive). Default: Infinity */
  max?: number;
  /** Step size for increment/decrement. Default: 1 */
  step?: number;
}

export interface UseCounterReturn {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  set: (value: number | ((prev: number) => number)) => void;
}

/**
 * Manage a numeric counter with bounds and step control.
 *
 * @param initialValue - Starting value (default: 0)
 * @param options - Optional min, max, and step
 */
export function useCounter(
  initialValue = 0,
  options: UseCounterOptions = {}
): UseCounterReturn {
  const { min = -Infinity, max = Infinity, step = 1 } = options;

  const clamp = useCallback(
    (value: number) => Math.min(max, Math.max(min, value)),
    [min, max]
  );

  const [count, setCount] = useState(() => clamp(initialValue));

  const increment = useCallback(() => {
    setCount((prev) => clamp(prev + step));
  }, [clamp, step]);

  const decrement = useCallback(() => {
    setCount((prev) => clamp(prev - step));
  }, [clamp, step]);

  const reset = useCallback(() => {
    setCount(clamp(initialValue));
  }, [clamp, initialValue]);

  const set = useCallback(
    (value: number | ((prev: number) => number)) => {
      setCount((prev) => {
        const next = typeof value === 'function' ? value(prev) : value;
        return clamp(next);
      });
    },
    [clamp]
  );

  return { count, increment, decrement, reset, set };
}

// Usage example (plain JS / non-React for illustration)
// const counter = { value: 0 };
// console.log('Initial:', counter.value);
