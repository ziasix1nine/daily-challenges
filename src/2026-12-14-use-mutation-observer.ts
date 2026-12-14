/**
 * Custom React hook to observe DOM mutations on a target element.
 * Useful for reacting to attribute, child, or character data changes.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * useMutationObserver(ref, (mutations) => {
 *   console.log('Mutations:', mutations);
 * }, { childList: true, subtree: true });
 */
import { useEffect, RefObject } from 'react';

export function useMutationObserver(
  targetRef: RefObject<HTMLElement | null>,
  callback: MutationCallback,
  options: MutationObserverInit = { childList: true, subtree: true, attributes: true }
): void {
  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new MutationObserver(callback);
    observer.observe(target, options);

    return () => {
      observer.disconnect();
    };
  }, [targetRef, callback, options]);
}

// Usage example:
// const ref = useRef<HTMLDivElement>(null);
// useMutationObserver(ref, (mutationsList) => {
//   for (const mutation of mutationsList) {
//     if (mutation.type === 'childList') {
//       console.log('A child node has been added or removed.');
//     }
//   }
// });
