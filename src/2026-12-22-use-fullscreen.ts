/**
 * Custom React hook to manage the Fullscreen API for an element.
 *
 * Provides isFullscreen state and toggle/enter/exit methods.
 * Automatically cleans up event listeners.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * const { isFullscreen, toggle } = useFullscreen(ref);
 *
 * return (
 *   <div ref={ref}>
 *     <button onClick={toggle}>
 *       {isFullscreen ? 'Exit' : 'Enter'} Fullscreen
 *     </button>
 *   </div>
 * );
 */
import { useCallback, useEffect, useState, type RefObject } from 'react';

export interface UseFullscreenReturn {
  isFullscreen: boolean;
  enter: () => Promise<void>;
  exit: () => Promise<void>;
  toggle: () => Promise<void>;
}

export function useFullscreen<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T | null>
): UseFullscreenReturn {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const enter = useCallback(async () => {
    const element = ref.current;
    if (!element || document.fullscreenElement) return;

    try {
      await element.requestFullscreen();
    } catch (error) {
      console.error('Failed to enter fullscreen:', error);
    }
  }, [ref]);

  const exit = useCallback(async () => {
    if (!document.fullscreenElement) return;

    try {
      await document.exitFullscreen();
    } catch (error) {
      console.error('Failed to exit fullscreen:', error);
    }
  }, []);

  const toggle = useCallback(async () => {
    if (isFullscreen) {
      await exit();
    } else {
      await enter();
    }
  }, [isFullscreen, enter, exit]);

  useEffect(() => {
    const handleChange = () => {
      setIsFullscreen(document.fullscreenElement === ref.current);
    };

    document.addEventListener('fullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
    };
  }, [ref]);

  return { isFullscreen, enter, exit, toggle };
}

// Usage example:
// import { useRef } from 'react';
// import { useFullscreen } from './use-fullscreen';
//
// function VideoPlayer() {
//   const videoRef = useRef<HTMLVideoElement>(null);
//   const { isFullscreen, toggle } = useFullscreen(videoRef);
//
//   return (
//     <div>
//       <video ref={videoRef} src="example.mp4" />
//       <button onClick={toggle}>
//         {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
//       </button>
//     </div>
//   );
// }
