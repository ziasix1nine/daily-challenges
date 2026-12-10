/**
 * A simple asynchronous mutex (mutual exclusion lock) for coordinating
 * access to shared resources in async JavaScript code.
 *
 * Useful for preventing race conditions when multiple async operations
 * need exclusive access to a resource (e.g., updating localStorage, writing to a file-like API).
 *
 * @example
 * const mutex = new AsyncMutex();
 *
 * async function updateSharedState() {
 *   const release = await mutex.acquire();
 *   try {
 *     // Critical section — only one caller at a time
 *     await someAsyncWork();
 *   } finally {
 *     release();
 *   }
 * }
 */
export class AsyncMutex {
  private queue: Array<() => void> = [];
  private locked = false;

  /**
   * Acquires the lock. Returns a release function that must be called
   * (usually in a finally block) to free the lock for the next waiter.
   */
  acquire(): Promise<() => void> {
    return new Promise((resolve) => {
      const tryAcquire = () => {
        if (!this.locked) {
          this.locked = true;
          resolve(() => this.release());
        } else {
          this.queue.push(tryAcquire);
        }
      };
      tryAcquire();
    });
  }

  private release(): void {
    this.locked = false;
    const next = this.queue.shift();
    if (next) next();
  }

  /**
   * Convenience wrapper that runs an async function while holding the lock.
   */
  async runExclusive<T>(fn: () => Promise<T> | T): Promise<T> {
    const release = await this.acquire();
    try {
      return await fn();
    } finally {
      release();
    }
  }
}

// Usage example
if (typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
  const mutex = new AsyncMutex();

  async function task(name: string, ms: number) {
    console.log(`${name} waiting...`);
    await mutex.runExclusive(async () => {
      console.log(`${name} started`);
      await new Promise((r) => setTimeout(r, ms));
      console.log(`${name} finished`);
    });
  }

  task("A", 300);
  task("B", 100);
  task("C", 200);
}
