/**
 * Merges multiple React refs into a single callback ref.
 * Useful when you need to forward a ref while also using it internally,
 * or combine refs from different sources (e.g. library + local).
 *
 * Supports both callback refs and RefObject.
 *
 * @example
 * const ref1 = useRef<HTMLDivElement>(null);
 * const ref2 = useRef<HTMLDivElement>(null);
 * const merged = mergeRefs(ref1, ref2);
 *
 * return <div ref={merged} />;
 */
export function mergeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined | null>
): React.RefCallback<T> {
  return (value: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') {
        ref(value);
      } else if (ref && typeof ref === 'object' && 'current' in ref) {
        (ref as React.MutableRefObject<T | null>).current = value;
      }
    }
  };
}

// Usage example:
// import { useRef } from 'react';
// const localRef = useRef<HTMLButtonElement>(null);
// const forwardedRef = ...; // from props
// <button ref={mergeRefs(localRef, forwardedRef)} />;
