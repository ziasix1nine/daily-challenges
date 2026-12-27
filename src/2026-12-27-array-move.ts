/**
 * Moves an item in an array from one index to another.
 * Returns a new array (does not mutate the original).
 *
 * Useful for drag-and-drop reordering, list management, etc.
 *
 * @template T
 * @param {readonly T[]} array - The source array
 * @param {number} fromIndex - The index of the item to move
 * @param {number} toIndex - The destination index
 * @returns {T[]} A new array with the item moved
 *
 * @example
 * const items = ['apple', 'banana', 'cherry', 'date'];
 * const reordered = arrayMove(items, 0, 2);
 * // => ['banana', 'cherry', 'apple', 'date']
 */
export function arrayMove<T>(
  array: readonly T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  if (fromIndex < 0 || fromIndex >= array.length || toIndex < 0 || toIndex >= array.length) {
    throw new RangeError('Indices must be within array bounds');
  }

  if (fromIndex === toIndex) {
    return array.slice();
  }

  const result = array.slice();
  const [moved] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, moved);
  return result;
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  const fruits = ['apple', 'banana', 'cherry', 'date'];
  console.log('Original:', fruits);
  console.log('Move 0 → 2:', arrayMove(fruits, 0, 2));
  console.log('Move 3 → 1:', arrayMove(fruits, 3, 1));
}
