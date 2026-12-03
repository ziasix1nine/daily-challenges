/**
 * Promise Timeout Utility
 *
 * Wraps any promise so it rejects with a TimeoutError if it does not settle
 * within the specified number of milliseconds. Ideal for guarding API calls,
 * animations, or other asynchronous work in frontend code.
 */

export class TimeoutError extends Error {
  constructor(message = 'Operation timed out') {
    super(message);
    this.name = 'TimeoutError';
  }
}

/**
 * Races a promise against a timeout.
 *
 * @template T
 * @param promise The promise to wrap
 * @param ms Timeout duration in milliseconds (must be > 0)
 * @param timeoutMessage Optional custom error message
 * @returns The resolved value of the original promise, or rejects with TimeoutError
 *
 * @example
 * const result = await withTimeout(fetch('/api/data'), 5000);
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  timeoutMessage?: string
): Promise<T> {
  if (ms <= 0) {
    return Promise.reject(
      new TimeoutError(timeoutMessage ?? 'Timeout must be a positive number')
    );
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(
        new TimeoutError(
          timeoutMessage ?? `Operation timed out after ${ms}ms`
        )
      );
    }, ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  });
}

// ---------- Usage example ----------
async function demo() {
  const slowPromise = new Promise<string>((resolve) => {
    setTimeout(() => resolve('completed'), 1500);
  });

  try {
    const value = await withTimeout(slowPromise, 800, 'Request took too long');
    console.log('Success:', value);
  } catch (err) {
    if (err instanceof TimeoutError) {
      console.error('Caught timeout:', err.message);
    } else {
      console.error('Other error:', err);
    }
  }
}

// Uncomment to run
// demo();
