/**
 * Custom React hook that observes DOM mutations on a target element
 * using MutationObserver.
 *
 * Useful for reacting to attribute, child, or character data changes.
 *
 * @example
 * ```tsx
 * function Component() {
 *   const ref = useRef<HTMLDivElement>(null);
 *   useMutationObserver(ref, (mutations) => {
 *     console.log('Mutations:', mutations);
 *   }, { attributes: true, childList: true });
 *
 *   return <div ref={ref}>Content</div>;
 * }
 * ```
 */
import { useEffect, useRef, type RefObject } from 'react';

export interface UseMutationObserverOptions extends MutationObserverInit {
  /** Whether the observer is enabled. Defaults to true. */
  enabled?: boolean;
}

export function useMutationObserver(
  target: RefObject<Node | null> | Node | null,
  callback: MutationCallback,
  options: UseMutationObserverOptions = {}
): void {
  const { enabled = true, ...observerOptions } = options;
  const callbackRef = useRef(callback);

  // Keep the latest callback without restarting the observer
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const node = target && 'current' in target ? target.current : target;
    if (!node) return;

    const observer = new MutationObserver((mutations, obs) => {
      callbackRef.current(mutations, obs);
    });

    observer.observe(node, observerOptions);

    return () => {
      observer.disconnect();
    };
  }, [target, enabled, JSON.stringify(observerOptions)]);
}

// Usage example (plain JS / non-React style also works with raw MutationObserver):
// const element = document.querySelector('#app');
// if (element) {
//   useMutationObserver({ current: element }, console.log, { childList: true, subtree: true });
// }
