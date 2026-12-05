/**
 * Counts the occurrences of each item (or derived key) in an array
 * and returns a Map of keys to their frequencies.
 *
 * Useful for analytics, grouping, or building histograms from data.
 *
 * @template T - Type of items in the array
 * @template K - Type of the key (string | number | symbol)
 * @param items - The array to count
 * @param keyFn - Optional function to extract a key from each item.
 *                 Defaults to using the item itself as the key.
 * @returns A Map from key to count
 *
 * @example
 * const counts = countBy(['apple', 'banana', 'apple', 'cherry']);
 * // Map(3) { 'apple' => 2, 'banana' => 1, 'cherry' => 1 }
 *
 * @example
 * const users = [{ role: 'admin' }, { role: 'user' }, { role: 'admin' }];
 * const byRole = countBy(users, u => u.role);
 * // Map(2) { 'admin' => 2, 'user' => 1 }
 */
export function countBy<T, K extends PropertyKey = T & PropertyKey>(
  items: readonly T[],
  keyFn: (item: T) => K = (item) => item as unknown as K
): Map<K, number> {
  const counts = new Map<K, number>();

  for (const item of items) {
    const key = keyFn(item);
    const current = counts.get(key) ?? 0;
    counts.set(key, current + 1);
  }

  return counts;
}

// Usage example:
// const words = ['hello', 'world', 'hello', 'typescript', 'world', 'hello'];
// const freq = countBy(words);
// console.log(freq.get('hello')); // 3
// console.log([...freq.entries()]);
// // [['hello', 3], ['world', 2], ['typescript', 1]]
