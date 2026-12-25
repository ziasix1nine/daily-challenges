/**
 * useIsInViewport
 * A lightweight React hook that reports whether an element is currently
 * intersecting the viewport (or a custom root). Uses IntersectionObserver
 * under the hood with sensible defaults.
 *
 * @example
 * const [ref, isInView] = useIsInViewport({ threshold: 0.5 });
 * return <section ref={ref}>{isInView ? 'Visible' : 'Offscreen'}</section>;
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseIsInViewportOptions extends IntersectionObserverInit {
  /** Whether observation is active. Default: true */
  enabled?: boolean;
  /** Initial value before first observation. Default: false */
  initialIsInView?: boolean;
}

export function useIsInViewport<T extends Element = HTMLElement>(
  options: UseIsInViewportOptions = {}
): [React.RefCallback<T>, boolean] {
  const {
    root = null,
    rootMargin = '0px',
    threshold = 0,
    enabled = true,
    initialIsInView = false,
  } = options;

  const [isInView, setIsInView] = useState(initialIsInView);
  const elementRef = useRef<T | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const disconnect = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
  }, []);

  const ref = useCallback(
    (node: T | null) => {
      disconnect();
      elementRef.current = node;

      if (!node || !enabled || typeof IntersectionObserver === 'undefined') {
        return;
      }

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          setIsInView(entry.isIntersecting);
        },
        { root, rootMargin, threshold }
      );

      observerRef.current.observe(node);
    },
    [root, rootMargin, threshold, enabled, disconnect]
  );

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  // Re-observe if options change while element is mounted
  useEffect(() => {
    if (elementRef.current) {
      ref(elementRef.current);
    }
  }, [root, rootMargin, threshold, enabled, ref]);

  return [ref, isInView];
}

// Usage example
/*
import { useIsInViewport } from './2026-12-25-use-is-in-viewport';

function LazySection() {
  const [ref, isInView] = useIsInViewport({
    threshold: 0.25,
    rootMargin: '100px',
  });

  return (
    <section ref={ref}>
      {isInView ? <ExpensiveComponent /> : <Placeholder />}
    </section>
  );
}
*/
