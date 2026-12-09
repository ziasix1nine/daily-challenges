/**
 * useLongPress - React hook for detecting long press (press-and-hold) gestures.
 *
 * Useful for context menus, mobile interactions, drag-to-start, etc.
 *
 * @example
 * const longPressHandlers = useLongPress({
 *   onLongPress: () => console.log('Long press detected!'),
 *   onClick: () => console.log('Regular click'),
 *   delay: 500,
 * });
 *
 * return <button {...longPressHandlers}>Hold me</button>;
 */

import { useCallback, useRef } from 'react';

export interface UseLongPressOptions {
  /** Called when a long press is detected */
  onLongPress: (event: React.PointerEvent | React.MouseEvent | React.TouchEvent) => void;
  /** Called on a normal click (short press) */
  onClick?: (event: React.PointerEvent | React.MouseEvent | React.TouchEvent) => void;
  /** Duration in ms to consider a press "long". Default: 400 */
  delay?: number;
  /** Whether to prevent the click event after a long press. Default: true */
  preventDefaultClick?: boolean;
}

export interface LongPressHandlers {
  onMouseDown: (event: React.MouseEvent) => void;
  onMouseUp: (event: React.MouseEvent) => void;
  onMouseLeave: (event: React.MouseEvent) => void;
  onTouchStart: (event: React.TouchEvent) => void;
  onTouchEnd: (event: React.TouchEvent) => void;
  onPointerDown?: (event: React.PointerEvent) => void;
  onPointerUp?: (event: React.PointerEvent) => void;
  onPointerLeave?: (event: React.PointerEvent) => void;
}

export function useLongPress({
  onLongPress,
  onClick,
  delay = 400,
  preventDefaultClick = true,
}: UseLongPressOptions): LongPressHandlers {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const targetRef = useRef<EventTarget | null>(null);
  const longPressTriggeredRef = useRef(false);

  const clear = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const start = useCallback(
    (event: React.PointerEvent | React.MouseEvent | React.TouchEvent) => {
      // Ignore if not primary button (left click / touch)
      if ('button' in event && event.button !== 0) return;

      longPressTriggeredRef.current = false;
      targetRef.current = event.target;

      timeoutRef.current = setTimeout(() => {
        longPressTriggeredRef.current = true;
        onLongPress(event);
      }, delay);
    },
    [onLongPress, delay]
  );

  const end = useCallback(
    (event: React.PointerEvent | React.MouseEvent | React.TouchEvent) => {
      clear();

      if (!longPressTriggeredRef.current && onClick) {
        onClick(event);
      }

      // Optional: prevent the synthetic click that follows touchend/mouseup
      if (longPressTriggeredRef.current && preventDefaultClick) {
        event.preventDefault?.();
      }

      longPressTriggeredRef.current = false;
    },
    [clear, onClick, preventDefaultClick]
  );

  const cancel = useCallback(() => {
    clear();
    longPressTriggeredRef.current = false;
  }, [clear]);

  return {
    onMouseDown: start,
    onMouseUp: end,
    onMouseLeave: cancel,
    onTouchStart: start,
    onTouchEnd: end,
    onPointerDown: start,
    onPointerUp: end,
    onPointerLeave: cancel,
  };
}

// ─── Usage example (uncomment to test in a React component) ───
/*
import { useLongPress } from './2026-12-09-use-long-press';

function Demo() {
  const handlers = useLongPress({
    onLongPress: () => alert('Long press!'),
    onClick: () => alert('Click!'),
    delay: 600,
  });

  return <button {...handlers}>Press and hold</button>;
}
*/
