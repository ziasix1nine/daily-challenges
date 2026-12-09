/**
 * objectDiff - Compute a shallow or deep difference between two plain objects.
 *
 * Returns an object containing only the keys that differ (or are missing)
 * from the `base` object compared to `target`.
 *
 * Useful for form dirty checking, patch generation, optimistic updates, etc.
 *
 * @example
 * const base = { a: 1, b: { c: 2 }, d: 3 };
 * const target = { a: 1, b: { c: 5 }, e: 4 };
 *
 * console.log(objectDiff(base, target));
 * // { b: { c: 5 }, d: undefined, e: 4 }
 */

export type DiffResult<T> = {
  [K in keyof T]?: T[K] | undefined;
} & Record<string, unknown>;

/**
 * Shallow object difference.
 * Keys present in either object that have different values (using ===)
 * or are missing from one side are included.
 */
export function objectDiff<T extends Record<string, unknown>>(base: T, target: T): Partial<T> {
  const result: Partial<T> = {};
  const allKeys = new Set([...Object.keys(base), ...Object.keys(target)]);

  for (const key of allKeys) {
    const baseVal = base[key as keyof T];
    const targetVal = target[key as keyof T];

    if (baseVal !== targetVal) {
      (result as any)[key] = targetVal;
    }
  }

  return result;
}

/**
 * Deep object difference (one level of nesting for objects).
 * For nested plain objects, recurses; otherwise uses ===.
 */
export function deepObjectDiff<T extends Record<string, unknown>>(base: T, target: T): DiffResult<T> {
  const result: DiffResult<T> = {};
  const allKeys = new Set([...Object.keys(base), ...Object.keys(target)]);

  for (const key of allKeys) {
    const baseVal = base[key as keyof T];
    const targetVal = target[key as keyof T];

    if (isPlainObject(baseVal) && isPlainObject(targetVal)) {
      const nested = deepObjectDiff(baseVal, targetVal);
      if (Object.keys(nested).length > 0) {
        (result as any)[key] = nested;
      }
    } else if (baseVal !== targetVal) {
      (result as any)[key] = targetVal;
    }
  }

  return result;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

// ─── Usage example ───
const base = { name: 'Alice', age: 30, address: { city: 'NYC', zip: '10001' } };
const updated = { name: 'Alice', age: 31, address: { city: 'NYC', zip: '10002' }, role: 'admin' };

console.log('Shallow diff:', objectDiff(base, updated));
// { age: 31, address: { city: 'NYC', zip: '10002' }, role: 'admin' }

console.log('Deep diff:', deepObjectDiff(base, updated));
// { age: 31, address: { zip: '10002' }, role: 'admin' }
