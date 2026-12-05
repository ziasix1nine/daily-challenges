/**
 * Custom React hook to manage the document title.
 *
 * Sets `document.title` to the provided value and optionally restores
 * the previous title when the component unmounts.
 *
 * @param title - The title to set
 * @param restoreOnUnmount - If true, restores the original title on unmount (default: false)
 *
 * @example
 * function ProductPage({ product }) {
 *   useDocumentTitle(`${product.name} | Store`);
 *   return <div>{product.name}</div>;
 * }
 *
 * @example
 * // Restore previous title on unmount
 * useDocumentTitle('Temporary Title', true);
 */
import { useEffect, useRef } from 'react';

export function useDocumentTitle(
  title: string,
  restoreOnUnmount: boolean = false
): void {
  const prevTitleRef = useRef<string>(document.title);

  useEffect(() => {
    const previous = prevTitleRef.current;
    document.title = title;

    return () => {
      if (restoreOnUnmount) {
        document.title = previous;
      }
    };
  }, [title, restoreOnUnmount]);
}

// Usage example:
// import { useDocumentTitle } from './2026-12-05-use-document-title';
//
// function Dashboard() {
//   useDocumentTitle('Dashboard - My App');
//   return <h1>Dashboard</h1>;
// }
