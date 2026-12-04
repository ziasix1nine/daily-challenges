/**
 * React hook that returns an AbortSignal which is automatically aborted
 * when the component unmounts. Useful for cancelling fetch requests,
 * timers, or any AbortSignal-compatible async work.
 *
 * @returns {AbortSignal} Signal that aborts on unmount
 *
 * @example
 * function UserProfile({ userId }: { userId: string }) {
 *   const signal = useAbortOnUnmount();
 *
 *   useEffect(() => {
 *     fetch(`/api/users/${userId}`, { signal })
 *       .then(res => res.json())
 *       .then(setUser)
 *       .catch(err => {
 *         if (err.name !== "AbortError") console.error(err);
 *       });
 *   }, [userId, signal]);
 *
 *   return <div>...</div>;
 * }
 */
import { useEffect, useRef } from "react";

export function useAbortOnUnmount(): AbortSignal {
  const controllerRef = useRef<AbortController | null>(null);

  if (controllerRef.current === null) {
    controllerRef.current = new AbortController();
  }

  useEffect(() => {
    const controller = controllerRef.current!;
    return () => {
      controller.abort();
      // Create a fresh controller for the next mount (StrictMode / remount safety)
      controllerRef.current = new AbortController();
    };
  }, []);

  return controllerRef.current.signal;
}

// Optional: also export a version that gives you the controller itself
export function useAbortController(): AbortController {
  const controllerRef = useRef<AbortController | null>(null);

  if (controllerRef.current === null) {
    controllerRef.current = new AbortController();
  }

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, []);

  return controllerRef.current!;
}
