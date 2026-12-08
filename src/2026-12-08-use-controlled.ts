/**
 * useControlled – React hook for controlled / uncontrolled components.
 *
 * Allows a component to work both as a controlled component (value + onChange)
 * and as an uncontrolled component (defaultValue).
 *
 * @example
 * function Toggle({
 *   value: valueProp,
 *   defaultValue = false,
 *   onChange,
 * }: {
 *   value?: boolean;
 *   defaultValue?: boolean;
 *   onChange?: (value: boolean) => void;
 * }) {
 *   const [value, setValue] = useControlled({
 *     value: valueProp,
 *     defaultValue,
 *     onChange,
 *   });
 *
 *   return (
 *     <button onClick={() => setValue(!value)}>
 *       {value ? 'On' : 'Off'}
 *     </button>
 *   );
 * }
 */
import { useCallback, useState } from 'react';

export interface UseControlledOptions<T> {
  /** Current controlled value. When defined, the component is controlled. */
  value?: T;
  /** Initial value used when the component is uncontrolled. */
  defaultValue: T;
  /** Called when the value changes (both controlled and uncontrolled). */
  onChange?: (value: T) => void;
}

export function useControlled<T>({
  value: valueProp,
  defaultValue,
  onChange,
}: UseControlledOptions<T>): [T, (next: T | ((prev: T) => T)) => void] {
  const isControlled = valueProp !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);

  const value = isControlled ? (valueProp as T) : uncontrolledValue;

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const nextValue =
        typeof next === 'function'
          ? (next as (prev: T) => T)(value)
          : next;

      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [isControlled, onChange, value]
  );

  return [value, setValue];
}

// ——— Usage example ———
/*
import { useControlled } from './2026-12-08-use-controlled';

function Input({
  value,
  defaultValue = '',
  onChange,
}: {
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
}) {
  const [val, setVal] = useControlled({ value, defaultValue, onChange });

  return (
    <input
      value={val}
      onChange={(e) => setVal(e.target.value)}
    />
  );
}
*/
