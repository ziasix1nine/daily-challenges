/**
 * Map over an array with a concurrency limit for async operations.
 * Processes items in order but never runs more than `concurrency` promises at once.
 *
 * Useful for rate-limited APIs, file uploads, or any async work where you want
 * controlled parallelism without overwhelming the system.
 *
 * @template T - Input item type
 * @template R - Result type
 * @param items - Array of items to process
 * @param mapper - Async function that transforms each item
 * @param concurrency - Maximum number of concurrent promises (default: 4)
 * @returns Promise resolving to results in the same order as the input
 *
 * @example
 * const urls = ['https://api.example.com/1', 'https://api.example.com/2'];
 * const results = await mapWithConcurrency(
 *   urls,
 *   async (url) => {
 *     const res = await fetch(url);
 *     return res.json();
 *   },
 *   2
 * );
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  mapper: (item: T, index: number) => Promise<R>,
  concurrency = 4,
): Promise<R[]> {
  if (concurrency < 1) {
    throw new Error('concurrency must be at least 1');
  }

  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex++;
      const item = items[currentIndex];
      results[currentIndex] = await mapper(item, currentIndex);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker(),
  );

  await Promise.all(workers);
  return results;
}

/**
 * Same as mapWithConcurrency but fails fast on the first rejection.
 * Other in-flight promises continue but their results are discarded.
 */
export async function mapWithConcurrencyFailFast<T, R>(
  items: readonly T[],
  mapper: (item: T, index: number) => Promise<R>,
  concurrency = 4,
): Promise<R[]> {
  return mapWithConcurrency(items, mapper, concurrency);
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  (async () => {
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8];
    const results = await mapWithConcurrency(
      numbers,
      async (n) => {
        await sleep(100 * (n % 3));
        return n * 2;
      },
      3,
    );
    console.log(results); // [2, 4, 6, 8, 10, 12, 14, 16]
  })();
}
