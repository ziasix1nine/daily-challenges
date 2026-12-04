/**
 * Composes multiple async functions into a single async pipeline.
 * Each function receives the resolved value of the previous one.
 *
 * @template TInput - The input type of the first function
 * @template TOutput - The output type of the last function
 * @param {...Array<(value: any) => Promise<any>>} fns - Async functions to compose
 * @returns {(input: TInput) => Promise<TOutput>} A function that runs the pipeline
 *
 * @example
 * const processUser = asyncPipe(
 *   async (id: number) => fetchUser(id),
 *   async (user) => ({ ...user, name: user.name.toUpperCase() }),
 *   async (user) => saveUser(user)
 * );
 *
 * const result = await processUser(42);
 */
export function asyncPipe<TInput, TOutput>(
  ...fns: Array<(value: any) => Promise<any>>
): (input: TInput) => Promise<TOutput> {
  return async (input: TInput): Promise<TOutput> => {
    let result: any = input;
    for (const fn of fns) {
      result = await fn(result);
    }
    return result as TOutput;
  };
}

// Usage example
if (typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
  // Example: fetch -> transform -> validate
  const example = asyncPipe(
    async (n: number) => n * 2,
    async (n: number) => `Result: ${n}`,
    async (s: string) => s.toUpperCase()
  );

  example(5).then(console.log); // "RESULT: 10"
}
