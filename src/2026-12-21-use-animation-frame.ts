/**
 * Custom React hook to run a callback on every requestAnimationFrame.
 *
 * The callback always receives the latest values from the component (no stale closures)
 * because it is stored in a ref. The animation loop starts on mount and is cleaned up
 * on unmount.
 *
 * Times are reported in milliseconds.
 *
 * @example
 * function SpinningBox() {
 *   const [rotation, setRotation] = useState(0);
 *
 *   useAnimationFrame(({ delta }) => {
 *     // Rotate at a constant speed independent of frame rate
 *     setRotation(prev => (prev + delta * 0.05) % 360);
 *   });
 *
 *   return <div style={{ transform: `rotate(${rotation}deg)` }}>Spinning</div>;
 * }
 */

import { useEffect, useRef } from 'react';

export interface AnimationFrameInfo {
  /** Milliseconds elapsed since the hook mounted */
  time: number;
  /** Milliseconds elapsed since the previous frame */
  delta: number;
}

export function useAnimationFrame(
  callback: (info: AnimationFrameInfo) => void
): void {
  const callbackRef = useRef(callback);
  // Always keep the latest callback
  callbackRef.current = callback;

  useEffect(() => {
    let frameId: number;
    const startTime = performance.now();
    let lastTime = startTime;

    const loop = (now: number) => {
      const time = now - startTime;
      const delta = now - lastTime;
      lastTime = now;

      callbackRef.current({ time, delta });

      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, []);
}

// Usage example (uncomment to test in a React component)
/*
import { useState } from 'react';

function Demo() {
  const [count, setCount] = useState(0);
  useAnimationFrame(({ delta }) => {
    if (delta > 16) {
      // roughly every frame
      setCount(c => c + 1);
    }
  });
  return <div>Frames: {count}</div>;
}
*/
