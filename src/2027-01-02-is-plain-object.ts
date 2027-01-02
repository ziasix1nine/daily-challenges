/**
 * Checks if a value is a plain object (created by the Object constructor or with object literal).
 * Excludes arrays, null, dates, and other built-in objects.
 *
 * Useful for safe property enumeration or deep merge operations.
 *
 * @example
 * isPlainObject({}) // true
 * isPlainObject({ a: 1 }) // true
 * isPlainObject(Object.create(null)) // true
 * isPlainObject([]) // false
 * isPlainObject(null) // false
 * isPlainObject(new Date()) // false
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  console.log(isPlainObject({ a: 1 })); // true
  console.log(isPlainObject([])); // false
  console.log(isPlainObject(null)); // false
}
