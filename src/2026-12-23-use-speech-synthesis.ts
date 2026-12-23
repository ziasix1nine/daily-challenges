/**
 * Custom React hook for the Web Speech Synthesis API.
 *
 * Provides a simple way to speak text, cancel speech, and track speaking state.
 * Works in browsers that support the Speech Synthesis API (most modern browsers).
 *
 * @example
 * ```tsx
 * function SpeakButton() {
 *   const { speak, cancel, isSpeaking, isSupported } = useSpeechSynthesis();
 *
 *   if (!isSupported) return <p>Speech synthesis not supported</p>;
 *
 *   return (
 *     <div>
 *       <button onClick={() => speak('Hello, world!')} disabled={isSpeaking}>
 *         Speak
 *       </button>
 *       <button onClick={cancel} disabled={!isSpeaking}>
 *         Stop
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export interface SpeechOptions {
  /** Speech rate (0.1 to 10). Default: 1 */
  rate?: number;
  /** Speech pitch (0 to 2). Default: 1 */
  pitch?: number;
  /** Volume (0 to 1). Default: 1 */
  volume?: number;
  /** BCP 47 language tag, e.g. 'en-US'. Default: browser default */
  lang?: string;
  /** Specific voice to use (from speechSynthesis.getVoices()) */
  voice?: SpeechSynthesisVoice;
}

export interface UseSpeechSynthesisReturn {
  /** Whether the browser supports the Speech Synthesis API */
  isSupported: boolean;
  /** Whether speech is currently in progress */
  isSpeaking: boolean;
  /** Speak the given text with optional options */
  speak: (text: string, options?: SpeechOptions) => void;
  /** Cancel any ongoing or queued speech */
  cancel: () => void;
  /** Pause ongoing speech */
  pause: () => void;
  /** Resume paused speech */
  resume: () => void;
}

export function useSpeechSynthesis(): UseSpeechSynthesisReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const cancel = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, options: SpeechOptions = {}) => {
      if (!isSupported || !text.trim()) return;

      // Cancel any current speech first
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options.rate ?? 1;
      utterance.pitch = options.pitch ?? 1;
      utterance.volume = options.volume ?? 1;
      if (options.lang) utterance.lang = options.lang;
      if (options.voice) utterance.voice = options.voice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [isSupported]
  );

  const pause = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.pause();
  }, [isSupported]);

  const resume = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.resume();
  }, [isSupported]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    isSpeaking,
    speak,
    cancel,
    pause,
    resume,
  };
}

// Usage example (can be removed in production)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // const { speak } = useSpeechSynthesis();
  // speak('This is a test of the speech synthesis hook.');
}
