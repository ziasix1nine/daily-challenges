/**
 * PromiseQueue - A simple sequential promise queue that processes tasks one at a time.
 *
 * Useful for rate-limiting, sequential API calls, or ensuring ordered side effects.
 *
 * @example
 * const queue = new PromiseQueue();
 * queue.add(() => fetch('/api/1'));
 * queue.add(() => fetch('/api/2')); // waits for the first to finish
 */
export class PromiseQueue {
  private queue: Array<() => Promise<unknown>> = [];
  private isProcessing = false;

  /**
   * Add a task to the queue. Returns a promise that resolves with the task's result.
   */
  add<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });

      this.process();
    });
  }

  private async process(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.queue.length > 0) {
      const task = this.queue.shift()!;
      try {
        await task();
      } catch {
        // Errors are already handled by the individual promise
      }
    }

    this.isProcessing = false;
  }

  /** Number of pending tasks */
  get size(): number {
    return this.queue.length;
  }

  /** Clear all pending tasks (does not cancel currently running task) */
  clear(): void {
    this.queue = [];
  }
}

// Usage example:
// const queue = new PromiseQueue();
//
// async function processItems(items: string[]) {
//   for (const item of items) {
//     await queue.add(async () => {
//       console.log('Processing', item);
//       await new Promise(r => setTimeout(r, 1000));
//       return item;
//     });
//   }
// }
