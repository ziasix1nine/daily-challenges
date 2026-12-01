/**
 * Inserts a separator between each item in an array.
 *
 * Useful for rendering lists with dividers, breadcrumbs, etc.
 *
 * @template T
 * @param {T[]} items - The array of items
 * @param {T} separator - The value to insert between items
 * @returns {T[]} New array with separators inserted
 *
 * @example
 * intersperse(['a', 'b', 'c'], '-')
 * // => ['a', '-', 'b', '-', 'c']
 *
 * @example
 * intersperse([1, 2, 3], 0)
 * // => [1, 0, 2, 0, 3]
 */
export function intersperse<T>(items: readonly T[], separator: T): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const result: T[] = [];
  for (let i = 0; i < items.length; i++) {
    result.push(items[i]);
    if (i < items.length - 1) {
      result.push(separator);
    }
  }
  return result;
}

/**
 * Overload that accepts a function to generate the separator
 * (useful when the separator depends on the surrounding items).
 */
export function intersperseWith<T>(
  items: readonly T[],
  separatorFn: (index: number, item: T, next: T) => T
): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const result: T[] = [];
  for (let i = 0; i < items.length; i++) {
    result.push(items[i]);
    if (i < items.length - 1) {
      result.push(separatorFn(i, items[i], items[i + 1]));
    }
  }
  return result;
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  const fruits = ['apple', 'banana', 'cherry'];
  console.log(intersperse(fruits, ' • '));
  // ['apple', ' • ', 'banana', ' • ', 'cherry']

  const numbers = [10, 20, 30, 40];
  console.log(
    intersperseWith(numbers, (i, curr, next) => `gap-${curr}-${next}`)
  );
}
