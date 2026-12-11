/**
 * useScrollDirection - React hook that detects the current scroll direction.
 *
 * Useful for showing/hiding headers, navigation bars, or other UI elements
 * based on whether the user is scrolling up or down.
 *
 * @example
 * const direction = useScrollDirection();
 * // direction === 'up' | 'down' | null
 *
 * return (
 *   <header className={direction === 'down' ? 'hidden' : 'visible'}>
 *     Navigation
 *   </header>
 * );
 */

import { useEffect, useState } from 'react';

export type ScrollDirection = 'up' | 'down' | null;

export interface UseScrollDirectionOptions {
  /** Initial scroll position threshold before detecting direction. Default: 0 */
  threshold?: number;
  /** Element to listen for scroll events. Defaults to window. */
  element?: HTMLElement | null;
}

export function useScrollDirection({
  threshold = 0,
  element,
}: UseScrollDirectionOptions = {}): ScrollDirection {
  const [scrollDirection, setScrollDirection] = useState<ScrollDirection>(null);

  useEffect(() => {
    const target = element ?? window;
    let lastScrollY = element ? element.scrollTop : window.scrollY;
    let ticking = false;

    const updateScrollDirection = () => {
      const scrollY = element ? element.scrollTop : window.scrollY;

      if (Math.abs(scrollY - lastScrollY) < threshold) {
        ticking = false;
        return;
      }

      setScrollDirection(scrollY > lastScrollY ? 'down' : 'up');
      lastScrollY = scrollY > 0 ? scrollY : 0;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollDirection);
        ticking = true;
      }
    };

    target.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      target.removeEventListener('scroll', onScroll);
    };
  }, [threshold, element]);

  return scrollDirection;
}

// ─── Usage example ───
/*
import { useScrollDirection } from './2026-12-11-use-scroll-direction';

function Header() {
  const direction = useScrollDirection({ threshold: 10 });

  return (
    <header
      style={{
        transform: direction === 'down' ? 'translateY(-100%)' : 'translateY(0)',
        transition: 'transform 0.3s ease',
      }}
    >
      Sticky Header
    </header>
  );
}
*/
