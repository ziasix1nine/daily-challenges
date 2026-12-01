/**
 * React hook that returns the user's preferred language(s)
 * based on `navigator.languages` / `navigator.language`.
 *
 * Automatically updates if the language preference changes
 * (supported in modern browsers via the `languagechange` event).
 *
 * @param {string} [fallback='en'] - Fallback language code
 * @returns {{ language: string; languages: readonly string[] }}
 *
 * @example
 * function Greeting() {
 *   const { language } = usePreferredLanguage();
 *   return <p>Current language: {language}</p>;
 * }
 */
import { useEffect, useState } from 'react';

export interface PreferredLanguage {
  /** Primary preferred language (e.g. "en-US") */
  language: string;
  /** Full list of preferred languages in order of preference */
  languages: readonly string[];
}

export function usePreferredLanguage(
  fallback = 'en'
): PreferredLanguage {
  const getLanguages = (): PreferredLanguage => {
    if (typeof navigator === 'undefined') {
      return { language: fallback, languages: [fallback] };
    }

    const langs =
      navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || fallback];

    return {
      language: langs[0] || fallback,
      languages: langs,
    };
  };

  const [state, setState] = useState<PreferredLanguage>(getLanguages);

  useEffect(() => {
    const handleChange = () => {
      setState(getLanguages());
    };

    window.addEventListener('languagechange', handleChange);
    return () => {
      window.removeEventListener('languagechange', handleChange);
    };
  }, []);

  return state;
}

// Usage example (React component)
/*
import { usePreferredLanguage } from './2026-12-01-use-preferred-language';

function App() {
  const { language, languages } = usePreferredLanguage('en');

  return (
    <div>
      <p>Primary: {language}</p>
      <p>All: {languages.join(', ')}</p>
    </div>
  );
}
*/
