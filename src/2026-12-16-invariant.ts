/**
 * Throws an error if the condition is falsy.
 * Useful for invariant checks and narrowing types in TypeScript.
 *
 * @param condition - The value to assert as truthy
 * @param message - Optional error message (can be a string or a function that returns a string for lazy evaluation)
 * @throws {Error} When the condition is falsy
 *
 * @example
 * function processUser(user: User | null) {
 *   invariant(user, 'User must be defined');
 *   // TypeScript now knows `user` is User
 *   console.log(user.name);
 * }
 */
export function invariant(
  condition: unknown,
  message?: string | (() => string)
): asserts condition {
  if (!condition) {
    const errorMessage =
      typeof message === 'function' ? message() : message ?? 'Invariant failed';
    throw new Error(errorMessage);
  }
}

/**
 * Same as `invariant` but returns the value when the condition passes,
 * which can be convenient for one-liners.
 */
export function invariantValue<T>(
  value: T | null | undefined | false,
  message?: string | (() => string)
): T {
  invariant(value, message);
  return value as T;
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  const user = { name: 'Ada' } as { name: string } | null;
  const name = invariantValue(user, 'Expected user').name;
  console.log(name); // "Ada"
}