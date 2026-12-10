import { useState, useEffect, useCallback, Dispatch, SetStateAction } from "react";

/**
 * React hook that syncs state with localStorage.
 * Works similarly to useState but persists the value across page reloads.
 *
 * @param key - localStorage key
 * @param initialValue - value used if nothing is stored (or on SSR)
 * @returns [state, setState] tuple
 *
 * @example
 * const [theme, setTheme] = useLocalStorageState("theme", "light");
 */
export function useLocalStorageState<T>(
  key: string,
  initialValue: T | (() => T)
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === "undefined") {
      return typeof initialValue === "function"
        ? (initialValue as () => T)()
        : initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item != null
        ? JSON.parse(item)
        : typeof initialValue === "function"
        ? (initialValue as () => T)()
        : initialValue;
    } catch {
      return typeof initialValue === "function"
        ? (initialValue as () => T)()
        : initialValue;
    }
  });

  const setStoredState = useCallback(
    (value: SetStateAction<T>) => {
      setState((prev) => {
        const next = typeof value === "function" ? (value as (p: T) => T)(prev) : value;
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem(key, JSON.stringify(next));
          }
        } catch {
          // Ignore quota errors or private mode
        }
        return next;
      });
    },
    [key]
  );

  // Keep in sync if the key changes or storage is modified elsewhere
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === key && e.storageArea === window.localStorage) {
        try {
          setState(e.newValue != null ? JSON.parse(e.newValue) : initialValue);
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [key, initialValue]);

  return [state, setStoredState];
}

// Usage example (React component)
/*
function ThemeSwitcher() {
  const [theme, setTheme] = useLocalStorageState("app-theme", "light");

  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      Current theme: {theme}
    </button>
  );
}
*/
