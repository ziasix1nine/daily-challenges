/**
 * promiseSeries
 *
 * Executes an array of async functions one after another (sequentially).
 * Stops on the first rejection (fail-fast) and returns all successful results.
 *
 * @param tasks - Array of functions that return a Promise
 * @returns Promise resolving to an array of results in the same order
 *
 * @example
 * const results = await promiseSeries([
 *   () => fetchUser(1),
 *   () => fetchPosts(1),
 *   () => fetchComments(1),
 * ]);
 */
export async function promiseSeries<T>(
  tasks: Array<() => Promise<T>>
): Promise<T[]> {
  const results: T[] = [];

  for (const task of tasks) {
    const result = await task();
    results.push(result);
  }

  return results;
}

/**
 * promiseSeriesSettled
 *
 * Same as promiseSeries but continues on errors and returns a settled result
 * for every task (similar to Promise.allSettled, but sequential).
 */
export async function promiseSeriesSettled<T>(
  tasks: Array<() => Promise<T>>
): Promise<PromiseSettledResult<T>[]> {
  const results: PromiseSettledResult<T>[] = [];

  for (const task of tasks) {
    try {
      const value = await task();
      results.push({ status: 'fulfilled', value });
    } catch (reason) {
      results.push({ status: 'rejected', reason });
    }
  }

  return results;
}

// Usage example:
// const users = await promiseSeries([
//   () => fetch('/api/user/1').then(r => r.json()),
//   () => fetch('/api/user/2').then(r => r.json()),
// ]);
// console.log(users);
