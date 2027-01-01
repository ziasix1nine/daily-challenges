/**
 * useFocusWithin
 *
 * Tracks whether focus is currently inside a container element.
 * Useful for styling parent elements when any child is focused
 * (e.g. highlighting a card when a form field inside it has focus).
 *
 * @example
 * function Card() {
 *   const { ref, isFocusWithin } = useFocusWithin<HTMLDivElement>();
 *
 *   return (
 *     <div
 *       ref={ref}
 *       className={isFocusWithin ? 'ring-2 ring-blue-500' : ''}
 *     >
 *       <input placeholder="Name" />
 *       <input placeholder="Email" />
 *     </div>
 *   );
 * }
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseFocusWithinReturn<T extends HTMLElement> {
  /** Ref to attach to the container element */
  ref: React.RefCallback<T>;
  /** True when focus is inside the container (or on the container itself) */
  isFocusWithin: boolean;
}

export function useFocusWithin<T extends HTMLElement = HTMLElement>(): UseFocusWithinReturn<T> {
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const nodeRef = useRef<T | null>(null);

  const ref = useCallback((node: T | null) => {
    nodeRef.current = node;
  }, []);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const handleFocusIn = () => setIsFocusWithin(true);
    const handleFocusOut = (event: FocusEvent) => {
      // relatedTarget is the element receiving focus.
      // If it's still inside the container, we stay focused-within.
      const next = event.relatedTarget as Node | null;
      if (next && node.contains(next)) {
        return;
      }
      setIsFocusWithin(false);
    };

    node.addEventListener('focusin', handleFocusIn);
    node.addEventListener('focusout', handleFocusOut);

    return () => {
      node.removeEventListener('focusin', handleFocusIn);
      node.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  return { ref, isFocusWithin };
}

// ─── Usage example (React) ───
/*
import { useFocusWithin } from './2027-01-01-use-focus-within';

function SearchBox() {
  const { ref, isFocusWithin } = useFocusWithin<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{
        border: isFocusWithin ? '2px solid #3b82f6' : '1px solid #ccc',
        padding: 8,
        borderRadius: 6,
      }}
    >
      <input type="search" placeholder="Search…" />
    </div>
  );
}
*/
