/**
 * Custom React hook for the Screen Wake Lock API.
 *
 * Prevents the screen from dimming or locking while the hook is active.
 * Automatically re-acquires the lock when the page becomes visible again.
 * Useful for video players, presentations, cooking timers, navigation apps, etc.
 *
 * @example
 * ```tsx
 * function VideoPlayer() {
 *   const { isSupported, isActive, request, release } = useWakeLock();
 *
 *   return (
 *     <div>
 *       <p>Wake Lock supported: {isSupported ? 'Yes' : 'No'}</p>
 *       <p>Currently active: {isActive ? 'Yes' : 'No'}</p>
 *       <button onClick={request} disabled={!isSupported || isActive}>
 *         Keep screen awake
 *       </button>
 *       <button onClick={release} disabled={!isActive}>
 *         Allow screen to sleep
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseWakeLockReturn {
  /** Whether the browser supports the Screen Wake Lock API */
  isSupported: boolean;
  /** Whether a wake lock is currently active */
  isActive: boolean;
  /** Request a screen wake lock */
  request: () => Promise<boolean>;
  /** Release the current wake lock */
  release: () => Promise<void>;
}

export function useWakeLock(): UseWakeLockReturn {
  const [isActive, setIsActive] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const isSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  const release = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // Ignore errors on release
      }
      wakeLockRef.current = null;
      setIsActive(false);
    }
  }, []);

  const request = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;

    try {
      // Release any existing lock first
      await release();

      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setIsActive(true);

      // Listen for unexpected release (e.g. tab hidden, battery low)
      sentinel.addEventListener('release', () => {
        wakeLockRef.current = null;
        setIsActive(false);
      });

      return true;
    } catch (error) {
      console.warn('Failed to acquire wake lock:', error);
      setIsActive(false);
      return false;
    }
  }, [isSupported, release]);

  // Re-acquire lock when page becomes visible again
  useEffect(() => {
    if (!isSupported) return;

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        wakeLockRef.current === null &&
        isActive
      ) {
        // Try to re-acquire if we previously had one
        request();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSupported, isActive, request]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      release();
    };
  }, [release]);

  return {
    isSupported,
    isActive,
    request,
    release,
  };
}

// Usage example (can be removed in production)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // const { request } = useWakeLock();
  // request();
}
