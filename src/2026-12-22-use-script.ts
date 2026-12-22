/**
 * Custom React hook to dynamically load and manage an external script.
 *
 * Useful for third-party libraries (analytics, payment SDKs, etc.).
 * Handles loading state, errors, and cleanup (removes script on unmount if desired).
 *
 * @example
 * const { loaded, error } = useScript('https://example.com/sdk.js');
 *
 * if (error) return <div>Failed to load SDK</div>;
 * if (!loaded) return <div>Loading...</div>;
 * return <div>SDK ready</div>;
 */
import { useEffect, useState } from 'react';

export interface UseScriptOptions {
  /** Remove the script tag when the component unmounts. Default: false */
  removeOnUnmount?: boolean;
  /** Additional attributes to set on the script element */
  attributes?: Record<string, string>;
}

export interface UseScriptReturn {
  loaded: boolean;
  error: Error | null;
}

export function useScript(
  src: string,
  options: UseScriptOptions = {}
): UseScriptReturn {
  const { removeOnUnmount = false, attributes = {} } = options;
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Avoid duplicate scripts
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        setLoaded(true);
      } else {
        existing.addEventListener('load', () => setLoaded(true));
        existing.addEventListener('error', () => setError(new Error(`Failed to load script: ${src}`)));
      }
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.loaded = 'false';

    Object.entries(attributes).forEach(([key, value]) => {
      script.setAttribute(key, value);
    });

    const handleLoad = () => {
      script.dataset.loaded = 'true';
      setLoaded(true);
    };

    const handleError = () => {
      setError(new Error(`Failed to load script: ${src}`));
    };

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);

    document.body.appendChild(script);

    return () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
      if (removeOnUnmount && script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [src, removeOnUnmount, attributes]);

  return { loaded, error };
}

// Usage example:
// function PaymentForm() {
//   const { loaded, error } = useScript('https://js.stripe.com/v3/', {
//     attributes: { 'data-testid': 'stripe-js' }
//   });
//
//   if (error) return <p>Error loading Stripe</p>;
//   if (!loaded) return <p>Loading payment form...</p>;
//
//   return <div>Stripe is ready</div>;
// }
