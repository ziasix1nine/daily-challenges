/**
 * Safely set a value at a nested path in an object, creating intermediate
 * objects as needed. Does not mutate the original object.
 *
 * Supports both dot notation strings and array paths.
 *
 * @example
 * ```ts
 * const obj = { user: { name: 'Alice' } };
 * const updated = setPath(obj, 'user.age', 30);
 * // => { user: { name: 'Alice', age: 30 } }
 *
 * const updated2 = setPath(obj, ['user', 'profile', 'bio'], 'Hello');
 * // => { user: { name: 'Alice', profile: { bio: 'Hello' } } }
 * ```
 */

type Path = string | (string | number)[];

export function setPath<T extends Record<string, any>>(obj: T, path: Path, value: unknown): T {
  const keys = Array.isArray(path) ? path : path.split('.').filter(Boolean);

  if (keys.length === 0) {
    return obj;
  }

  // Clone the root to avoid mutation
  const result = Array.isArray(obj) ? [...obj] : { ...obj } as T;
  let current: any = result;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    const nextKey = keys[i + 1];
    const isNextIndex = typeof nextKey === 'number' || /^\d+$/.test(String(nextKey));

    if (current[key] == null || typeof current[key] !== 'object') {
      current[key] = isNextIndex ? [] : {};
    } else {
      // Clone the intermediate object/array so we don't mutate the original
      current[key] = Array.isArray(current[key]) ? [...current[key]] : { ...current[key] };
    }

    current = current[key];
  }

  const lastKey = keys[keys.length - 1];
  current[lastKey] = value;

  return result;
}

/**
 * Get a value at a nested path. Returns undefined if path doesn't exist.
 */
export function getPath<T = unknown>(obj: any, path: Path, defaultValue?: T): T | undefined {
  const keys = Array.isArray(path) ? path : path.split('.').filter(Boolean);
  let current = obj;

  for (const key of keys) {
    if (current == null || typeof current !== 'object') {
      return defaultValue;
    }
    current = current[key];
  }

  return current === undefined ? defaultValue : current;
}

// Usage example
const example = { a: { b: 1 } };
const next = setPath(example, 'a.c', 2);
console.log(next); // { a: { b: 1, c: 2 } }
console.log(getPath(next, 'a.c')); // 2
console.log(example); // original unchanged
