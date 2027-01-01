/**
 * Array Rotate
 *
 * Rotates an array left or right by a given number of positions.
 * Returns a new array (does not mutate the original).
 *
 * @example
 * rotate([1, 2, 3, 4, 5], 2);        // [3, 4, 5, 1, 2] (left)
 * rotate([1, 2, 3, 4, 5], -2);       // [4, 5, 1, 2, 3] (right)
 * rotate(['a', 'b', 'c'], 1);        // ['b', 'c', 'a']
 * rotate([1, 2, 3], 0);              // [1, 2, 3]
 * rotate([], 5);                     // []
 */

export function rotate<T>(array: readonly T[], positions: number): T[] {
  const len = array.length;
  if (len === 0 || positions === 0) {
    return [...array];
  }

  // Normalize positions to the range [0, len)
  const normalized = ((positions % len) + len) % len;

  if (normalized === 0) {
    return [...array];
  }

  return [...array.slice(normalized), ...array.slice(0, normalized)];
}

/**
 * Rotate left by `n` positions (positive direction).
 * Alias for `rotate(array, n)`.
 */
export function rotateLeft<T>(array: readonly T[], n: number): T[] {
  return rotate(array, n);
}

/**
 * Rotate right by `n` positions.
 * Equivalent to `rotate(array, -n)`.
 */
export function rotateRight<T>(array: readonly T[], n: number): T[] {
  return rotate(array, -n);
}

// ─── Usage example ───
if (import.meta.env?.DEV || typeof process !== 'undefined') {
  const items = [1, 2, 3, 4, 5];
  console.log('rotate left 2:', rotate(items, 2));
  console.log('rotate right 2:', rotate(items, -2));
  console.log('rotateRight(items, 1):', rotateRight(items, 1));
  console.log('original unchanged:', items);
}
