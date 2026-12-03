/**
 * useIsOverflowing – React hook
 *
 * Detects whether an element’s content is overflowing its container
 * (horizontally, vertically, or both). Useful for showing tooltips on truncated
 * text, scroll indicators, or adaptive UI.
 *
 * Works with ResizeObserver under the hood and re-checks on window resize.
 */

import { useEffect, useState, useRef, useCallback } from 'react';

type OverflowState = {
  isOverflowing: boolean;
  isOverflowingX: boolean;
  isOverflowingY: boolean;
};

/**
 * Hook that reports overflow status of a DOM element.
 *
 * @param ref A ref attached to the element you want to observe
 * @returns Current overflow state
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * const { isOverflowing } = useIsOverflowing(ref);
 *
 * return (
 *   <div ref={ref} className="truncate">
 *     Very long text that might overflow
 *     {isOverflowing && <Tooltip>Full text</Tooltip>}
 *   </div>
 * );
 */
export function useIsOverflowing<T extends HTMLElement>(
  ref: React.RefObject<T | null>
): OverflowState {
  const [state, setState] = useState<OverflowState>({
    isOverflowing: false,
    isOverflowingX: false,
    isOverflowingY: false,
  });

  const checkOverflow = useCallback(() => {
    const el = ref.current;
    if (!el) {
      setState({
        isOverflowing: false,
        isOverflowingX: false,
        isOverflowingY: false,
      });
      return;
    }

    const isOverflowingX = el.scrollWidth > el.clientWidth;
    const isOverflowingY = el.scrollHeight > el.clientHeight;

    setState({
      isOverflowing: isOverflowingX || isOverflowingY,
      isOverflowingX,
      isOverflowingY,
    });
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    checkOverflow();

    const resizeObserver = new ResizeObserver(checkOverflow);
    resizeObserver.observe(el);

    // Also listen to window resize for safety
    window.addEventListener('resize', checkOverflow);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', checkOverflow);
    };
  }, [ref, checkOverflow]);

  return state;
}

// ---------- Usage example ----------
/*
import { useRef } from 'react';
import { useIsOverflowing } from './2026-12-03-use-is-overflowing';

function TruncatedText({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { isOverflowing } = useIsOverflowing(ref);

  return (
    <p
      ref={ref}
      style={{
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: 200,
      }}
      title={isOverflowing ? children : undefined}
    >
      {children}
    </p>
  );
}
*/
