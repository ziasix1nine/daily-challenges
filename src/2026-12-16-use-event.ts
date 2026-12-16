import { useCallback, useRef, useLayoutEffect } from 'react';

/**
 * Creates a stable callback that always calls the latest version of the provided function.
 * The returned function identity never changes, which is ideal for event handlers,
 * effects, and other places where you need a stable reference but still want
 * to read the latest props/state.
 *
 * This is the pattern popularized by the React team's useEvent RFC.
 *
 * @param callback - The function to stabilize. It will always be the most recent one.
 * @returns A stable function reference that forwards to the latest callback.
 *
 * @example
 * function Chat({ sendMessage }: { sendMessage: (text: string) => void }) {
 *   const onSend = useEvent((text: string) => {
 *     // Always sees the latest sendMessage, even if parent re-renders
 *     sendMessage(text);
 *   });
 *
 *   // Safe to pass to a memoized child or use in an effect without extra deps
 *   return <MessageInput onSubmit={onSend} />;
 * }
 */
export function useEvent<T extends (...args: any[]) => any>(callback: T): T {
  const callbackRef = useRef(callback);

  // Keep the ref up to date with the latest callback
  useLayoutEffect(() => {
    callbackRef.current = callback;
  });

  // Return a stable function that always calls the latest version
  return useCallback(
    ((...args: Parameters<T>) => {
      return callbackRef.current(...args);
    }) as T,
    []
  );
}

// Usage example (would be used inside a React component)
/*
function Example() {
  const [count, setCount] = useState(0);

  const handleClick = useEvent(() => {
    // Always reads the current count
    console.log('Current count:', count);
    setCount(c => c + 1);
  });

  return <button onClick={handleClick}>Increment</button>;
}
*/