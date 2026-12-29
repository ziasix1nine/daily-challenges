/**
 * Throttle an async function so it can only execute once per interval,
 * while still returning the latest promise result.
 *
 * Useful for rate-limiting API calls, search inputs, or scroll/resize handlers
 * that trigger async work.
 *
 * @example
 * ```ts
 * const search = asyncThrottle(async (query: string) => {
 *   const res = await fetch(`/api/search?q=${query}`);
 *   return res.json();
 * }, 300);
 *
 * // Rapid calls will only execute the function at most once every 300ms.
 * // Intermediate calls return the promise of the most recent execution.
 * const result = await search('react');
 * ```
 */

export interface AsyncThrottleOptions {
  /** Leading edge: execute immediately on the first call. Default: true */
  leading?: boolean;
  /** Trailing edge: execute once more after the interval if called during throttle. Default: true */
  trailing?: boolean;
}

/**
 * Creates a throttled version of an async function.
 *
 * @param fn - The async function to throttle
 * @param wait - Minimum time between executions in milliseconds
 * @param options - Leading/trailing behavior
 */
export function asyncThrottle<
  TArgs extends any[],
  TResult
>(
  fn: (...args: TArgs) => Promise<TResult>,
  wait: number,
  options: AsyncThrottleOptions = {}
): (...args: TArgs) => Promise<TResult> {
  const { leading = true, trailing = true } = options;

  let lastExecTime = 0;
  let trailingTimeout: ReturnType<typeof setTimeout> | null = null;
  let trailingArgs: TArgs | null = null;
  let pendingPromise: Promise<TResult> | null = null;
  let resolvePending: ((value: TResult) => void) | null = null;
  let rejectPending: ((reason?: any) => void) | null = null;

  const execute = async (args: TArgs): Promise<TResult> => {
    lastExecTime = Date.now();
    try {
      const result = await fn(...args);
      if (resolvePending) resolvePending(result);
      return result;
    } catch (error) {
      if (rejectPending) rejectPending(error);
      throw error;
    } finally {
      pendingPromise = null;
      resolvePending = null;
      rejectPending = null;
    }
  };

  const throttled = (...args: TArgs): Promise<TResult> => {
    const now = Date.now();
    const remaining = wait - (now - lastExecTime);

    // Create a shared promise for trailing calls if needed
    if (!pendingPromise) {
      pendingPromise = new Promise<TResult>((resolve, reject) => {
        resolvePending = resolve;
        rejectPending = reject;
      });
    }

    if (remaining <= 0) {
      // Can execute now
      if (trailingTimeout) {
        clearTimeout(trailingTimeout);
        trailingTimeout = null;
        trailingArgs = null;
      }

      if (leading || lastExecTime !== 0) {
        return execute(args);
      }
    }

    // Schedule trailing execution
    if (trailing) {
      trailingArgs = args;
      if (!trailingTimeout) {
        trailingTimeout = setTimeout(() => {
          trailingTimeout = null;
          if (trailingArgs) {
            const argsToRun = trailingArgs;
            trailingArgs = null;
            execute(argsToRun);
          }
        }, remaining > 0 ? remaining : wait);
      }
    }

    return pendingPromise;
  };

  // Attach cancel method for cleanup
  (throttled as any).cancel = () => {
    if (trailingTimeout) {
      clearTimeout(trailingTimeout);
      trailingTimeout = null;
      trailingArgs = null;
    }
    pendingPromise = null;
    resolvePending = null;
    rejectPending = null;
  };

  return throttled;
}

// Usage example
async function demo() {
  const throttledFetch = asyncThrottle(
    async (id: number) => {
      console.log('Fetching', id);
      await new Promise((r) => setTimeout(r, 100));
      return { id, data: 'result' };
    },
    500
  );

  // These will be throttled
  throttledFetch(1);
  throttledFetch(2);
  const result = await throttledFetch(3);
  console.log('Final result:', result);
}

// demo();
