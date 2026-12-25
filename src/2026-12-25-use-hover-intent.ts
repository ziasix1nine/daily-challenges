/**
 * useHoverIntent
 * A React hook that only triggers hover after the pointer has been over the element
 * for a minimum delay, and leaves after a separate delay. Useful for menus and tooltips
 * to prevent accidental triggers.
 *
 * @example
 * const [ref, isHovering] = useHoverIntent({ enterDelay: 200, leaveDelay: 300 });
 * return <div ref={ref}>{isHovering ? 'Hovered!' : 'Hover me'}</div>;
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export interface HoverIntentOptions {
  /** Delay in ms before considering the hover "intentional" on enter. Default: 150 */
  enterDelay?: number;
  /** Delay in ms before considering the hover ended on leave. Default: 200 */
  leaveDelay?: number;
  /** Whether the hook is active. Default: true */
  enabled?: boolean;
}

export function useHoverIntent<T extends HTMLElement = HTMLElement>(
  options: HoverIntentOptions = {}
): [React.RefCallback<T>, boolean] {
  const {
    enterDelay = 150,
    leaveDelay = 200,
    enabled = true,
  } = options;

  const [isHovering, setIsHovering] = useState(false);
  const enterTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const elementRef = useRef<T | null>(null);

  const clearTimeouts = useCallback(() => {
    if (enterTimeout.current) {
      clearTimeout(enterTimeout.current);
      enterTimeout.current = null;
    }
    if (leaveTimeout.current) {
      clearTimeout(leaveTimeout.current);
      leaveTimeout.current = null;
    }
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (!enabled) return;
    clearTimeouts();
    enterTimeout.current = setTimeout(() => {
      setIsHovering(true);
    }, enterDelay);
  }, [enabled, enterDelay, clearTimeouts]);

  const handleMouseLeave = useCallback(() => {
    if (!enabled) return;
    clearTimeouts();
    leaveTimeout.current = setTimeout(() => {
      setIsHovering(false);
    }, leaveDelay);
  }, [enabled, leaveDelay, clearTimeouts]);

  const ref = useCallback(
    (node: T | null) => {
      // Cleanup previous
      if (elementRef.current) {
        elementRef.current.removeEventListener('mouseenter', handleMouseEnter);
        elementRef.current.removeEventListener('mouseleave', handleMouseLeave);
      }

      elementRef.current = node;

      if (node && enabled) {
        node.addEventListener('mouseenter', handleMouseEnter);
        node.addEventListener('mouseleave', handleMouseLeave);
      }
    },
    [handleMouseEnter, handleMouseLeave, enabled]
  );

  useEffect(() => {
    return () => {
      clearTimeouts();
      if (elementRef.current) {
        elementRef.current.removeEventListener('mouseenter', handleMouseEnter);
        elementRef.current.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [clearTimeouts, handleMouseEnter, handleMouseLeave]);

  return [ref, isHovering];
}

// Usage example
/*
import { useHoverIntent } from './2026-12-25-use-hover-intent';

function TooltipTrigger() {
  const [ref, isHovering] = useHoverIntent({ enterDelay: 250, leaveDelay: 150 });

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      Hover for tooltip
      {isHovering && (
        <div style={{ position: 'absolute', top: '100%' }}>
          Intentional hover detected!
        </div>
      )}
    </div>
  );
}
*/
