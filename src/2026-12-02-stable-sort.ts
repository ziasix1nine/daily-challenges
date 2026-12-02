/**
 * Stable sort for arrays. Preserves original order of equal elements.
 * Useful when the default Array.sort is not guaranteed to be stable
 * in older environments, or when you want explicit stability.
 *
 * @template T
 * @param array - The array to sort (not mutated)
 * @param compareFn - Comparison function (same signature as Array.sort)
 * @returns A new sorted array
 *
 * @example
 * const items = [
 *   { name: 'A', priority: 1 },
 *   { name: 'B', priority: 2 },
 *   { name: 'C', priority: 1 },
 * ];
 * const sorted = stableSort(items, (a, b) => a.priority - b.priority);
 * // Result keeps A before C since they have equal priority
 */
export function stableSort<T>(
  array: readonly T[],
  compareFn?: (a: T, b: T) => number
): T[] {
  // Decorate with original index to make sort stable
  const decorated = array.map((item, index) => ({ item, index }));

  decorated.sort((a, b) => {
    const result = compareFn ? compareFn(a.item, b.item) : 0;
    // If equal, fall back to original index
    return result !== 0 ? result : a.index - b.index;
  });

  return decorated.map(({ item }) => item);
}

// Usage example:
const people = [
  { name: 'Alice', age: 30 },
  { name: 'Bob', age: 25 },
  { name: 'Charlie', age: 30 },
  { name: 'Diana', age: 25 },
];

const byAge = stableSort(people, (a, b) => a.age - b.age);
console.log(byAge.map(p => p.name));
// ['Bob', 'Diana', 'Alice', 'Charlie'] — equal ages preserve original order
