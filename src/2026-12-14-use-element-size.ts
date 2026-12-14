/**
 * Custom React hook to measure an element's size using ResizeObserver.
 * Returns the current width and height of the observed element.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * const { width, height } = useElementSize(ref);
 *
 * return <div ref={ref}>Size: {width} x {height}</div>;
 */
import { useEffect, useState, useRef, RefObject } from 'react';

export interface ElementSize {
  width: number;
  height: number;
}

export function useElementSize<T extends HTMLElement = HTMLDivElement>(
  elementRef: RefObject<T | null>
): ElementSize {
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 });

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width, height } = entry.contentRect;
        setSize({ width: Math.round(width), height: Math.round(height) });
      }
    });

    observer.observe(element);

    // Initial measurement
    const rect = element.getBoundingClientRect();
    setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });

    return () => {
      observer.disconnect();
    };
  }, [elementRef]);

  return size;
}

// Usage example:
// import { useRef } from 'react';
// const ref = useRef<HTMLDivElement>(null);
// const { width, height } = useElementSize(ref);
