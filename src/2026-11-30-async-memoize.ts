/**
 * Async memoization with optional TTL and size limit.
 * Caches the resolved value of async functions. Concurrent calls for the same key share the same promise.
 *
 * @example
 * const fetchUser = asyncMemoize(
 *   async (id: string) => {
 *     const res = await fetch(`/api/users/${id}`);
 *     return res.json();
 *   },
 *   { ttl: 60_000, maxSize: 100 }
 * );
 *
 * await fetchUser('123'); // network
 * await fetchUser('123'); // cache hit
 */

export interface AsyncMemoizeOptions {
  /** Time-to-live in milliseconds. Defaults to Infinity. */
  ttl?: number;
  /** Maximum number of cached entries. Defaults to 500. */
  maxSize?: number;
  /** Custom key generator. Defaults to JSON.stringify of arguments. */
  getKey?: (...args: any[]) => string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export function asyncMemoize<
  TArgs extends any[],
  TResult
>(
  fn: (...args: TArgs) => Promise<TResult>,
  options: AsyncMemoizeOptions = {}
): (...args: TArgs) => Promise<TResult> {
  const {
    ttl = Infinity,
    maxSize = 500,
    getKey = (...args) => JSON.stringify(args),
  } = options;

  const cache = new Map<string, CacheEntry<TResult>>();
  const pending = new Map<string, Promise<TResult>>();

  const evictIfNeeded = () => {
    if (cache.size <= maxSize) return;
    // Simple FIFO eviction
    const firstKey = cache.keys().next().value;
    if (firstKey !== undefined) {
      cache.delete(firstKey);
    }
  };

  return async function memoized(...args: TArgs): Promise<TResult> {
    const key = getKey(...args);
    const now = Date.now();

    const cached = cache.get(key);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    if (cached) {
      cache.delete(key);
    }

    const existingPending = pending.get(key);
    if (existingPending) {
      return existingPending;
    }

    const promise = fn(...args)
      .then((value) => {
        cache.set(key, {
          value,
          expiresAt: ttl === Infinity ? Infinity : now + ttl,
        });
        evictIfNeeded();
        pending.delete(key);
        return value;
      })
      .catch((err) => {
        pending.delete(key);
        throw err;
      });

    pending.set(key, promise);
    return promise;
  };
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  const delayedAdd = asyncMemoize(
    async (a: number, b: number) => {
      await new Promise((r) => setTimeout(r, 100));
      return a + b;
    },
    { ttl: 5000 }
  );

  // delayedAdd(1, 2).then(console.log); // computes
  // delayedAdd(1, 2).then(console.log); // cached
}
