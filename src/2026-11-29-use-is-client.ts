/**
 * React hook that returns true only after the component has mounted on the client.
 *
 * Essential for avoiding hydration mismatches when you need to render
 * client-only content (window, localStorage, browser APIs, etc.).
 *
 * Works with React 18+ (including concurrent features).
 */

import { useEffect, useState } from "react";

/**
 * Returns `false` during SSR and the first client render,
 * then `true` after the component mounts.
 *
 * @example
 * function Component() {
 *   const isClient = useIsClient();
 *
 *   if (!isClient) return <div>Loading…</div>; // or null / skeleton
 *
 *   return <div>Client-only: {window.innerWidth}</div>;
 * }
 */
export function useIsClient(): boolean {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
}

/**
 * Alternative that returns a stable callback which is only true after mount.
 * Useful when you want to avoid extra re-renders in some cases.
 *
 * @example
 * const isClient = useIsClientOnce();
 * // isClient() returns false on first call, true thereafter
 */
export function useIsClientOnce(): () => boolean {
  const isClientRef = { current: false };

  useEffect(() => {
    isClientRef.current = true;
  }, []);

  return () => isClientRef.current;
}

// Usage example (would be inside a React component):
// const isClient = useIsClient();
// return isClient ? <ClientOnlyChart /> : <Skeleton />;
