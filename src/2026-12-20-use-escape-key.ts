/**
 * Custom React hook to detect when the Escape key is pressed.
 * Useful for closing modals, dropdowns, or canceling actions.
 *
 * @param handler - Callback function to run when Escape is pressed
 * @param options - Optional configuration
 * @param options.enabled - Whether the listener is active (default: true)
 * @param options.target - Event target (default: document)
 *
 * @example
 * function Modal({ onClose }) {
 *   useEscapeKey(onClose);
 *   return <div>Modal content</div>;
 * }
 */
import { useEffect, useRef } from 'react';

export interface UseEscapeKeyOptions {
  enabled?: boolean;
  target?: Document | HTMLElement | null;
}

export function useEscapeKey(
  handler: (event: KeyboardEvent) => void,
  options: UseEscapeKeyOptions = {}
): void {
  const { enabled = true, target = typeof document !== 'undefined' ? document : null } = options;
  const handlerRef = useRef(handler);

  // Keep the latest handler without re-subscribing
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!enabled || !target) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Esc') {
        handlerRef.current(event);
      }
    };

    target.addEventListener('keydown', handleKeyDown);

    return () => {
      target.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, target]);
}

// Usage example:
// import { useEscapeKey } from './use-escape-key';
//
// function Dialog({ open, onClose }) {
//   useEscapeKey(onClose, { enabled: open });
//   if (!open) return null;
//   return (
//     <div role="dialog">
//       <button onClick={onClose}>Close</button>
//       <p>Press Escape to close</p>
//     </div>
//   );
// }
