import { useEffect, useRef } from 'react';

/**
 * React hook that sets the document title and restores the previous title on unmount.
 * Useful for page-level titles without manually managing document.title.
 *
 * @param {string} title - The title to set
 * @param {boolean} [restoreOnUnmount=true] - Whether to restore the original title when the component unmounts
 *
 * @example
 * function UserProfile({ user }) {
 *   useDocumentTitle(`${user.name} | My App`);
 *   return <div>...</div>;
 * }
 *
 * // Without restoring previous title
 * useDocumentTitle('Dashboard', false);
 */
export function useDocumentTitle(title: string, restoreOnUnmount = true): void {
  const previousTitle = useRef<string | null>(null);

  useEffect(() => {
    if (previousTitle.current === null) {
      previousTitle.current = document.title;
    }

    document.title = title;

    return () => {
      if (restoreOnUnmount && previousTitle.current !== null) {
        document.title = previousTitle.current;
      }
    };
  }, [title, restoreOnUnmount]);
}

// Usage example (React component context assumed)
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  console.log('useDocumentTitle hook ready — import and call inside a React component.');
}
