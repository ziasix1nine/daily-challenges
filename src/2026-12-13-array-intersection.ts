/**
 * Array intersection utility.
 *
 * Returns the elements that exist in all provided arrays.
 * Supports an optional key extractor or equality function for complex values.
 *
 * @example
 * intersection([1, 2, 3], [2, 3, 4]) // [2, 3]
 * intersection([{id: 1}, {id: 2}], [{id: 2}, {id: 3}], item => item.id)
 */
export function intersection<T>(
  arrays: ReadonlyArray<ReadonlyArray<T>>,
  keyFn?: (item: T) => unknown
): T[] {
  if (arrays.length === 0) return [];
  if (arrays.length === 1) return [...arrays[0]];

  const [first, ...rest] = arrays;

  const keyOf = keyFn ?? ((item: T) => item);

  // Build sets of keys for the remaining arrays for O(1) lookups
  const keySets = rest.map(
    (arr) => new Set(arr.map(keyOf))
  );

  const seen = new Set<unknown>();
  const result: T[] = [];

  for (const item of first) {
    const key = keyOf(item);
    if (seen.has(key)) continue;

    const isInAll = keySets.every((set) => set.has(key));
    if (isInAll) {
      seen.add(key);
      result.push(item);
    }
  }

  return result;
}

/**
 * Convenience overload for two arrays.
 */
export function intersectionOf<T>(
  a: ReadonlyArray<T>,
  b: ReadonlyArray<T>,
  keyFn?: (item: T) => unknown
): T[] {
  return intersection([a, b], keyFn);
}

// Usage example
if (typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
  console.log(intersection([[1, 2, 3, 2], [2, 3, 4], [3, 2]]));
  // → [2, 3]

  const users = [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
    { id: 3, name: "Charlie" },
  ];
  const active = [
    { id: 2, name: "Bob" },
    { id: 4, name: "Diana" },
  ];
  console.log(intersection([users, active], (u) => u.id));
  // → [{ id: 2, name: "Bob" }]
}
