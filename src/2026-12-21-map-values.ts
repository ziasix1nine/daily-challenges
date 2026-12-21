/**
 * Maps the values of an object using a provided iteratee function.
 * The original object is not mutated. Keys are preserved.
 *
 * @example
 * const scores = { alice: 10, bob: 20, charlie: 15 };
 * const doubled = mapValues(scores, (score) => score * 2);
 * // => { alice: 20, bob: 40, charlie: 30 }
 *
 * const withIndex = mapValues(scores, (score, key) => `${key}: ${score}`);
 * // => { alice: 'alice: 10', bob: 'bob: 20', charlie: 'charlie: 15' }
 */

export function mapValues<
  T extends Record<string, unknown>,
  U
>(
  object: T,
  iteratee: (value: T[keyof T], key: keyof T, object: T) => U
): { [K in keyof T]: U } {
  const result = {} as { [K in keyof T]: U };

  for (const key in object) {
    if (Object.prototype.hasOwnProperty.call(object, key)) {
      result[key] = iteratee(object[key], key, object);
    }
  }

  return result;
}

/**
 * Maps the keys of an object using a provided iteratee function.
 * Values are preserved. If the iteratee produces duplicate keys, later ones overwrite earlier ones.
 *
 * @example
 * const data = { firstName: 'Ada', lastName: 'Lovelace' };
 * const snake = mapKeys(data, (value, key) => key.replace(/([A-Z])/g, '_$1').toLowerCase());
 * // => { first_name: 'Ada', last_name: 'Lovelace' }
 */

export function mapKeys<
  T extends Record<string, unknown>,
  K extends string | number | symbol
>(
  object: T,
  iteratee: (value: T[keyof T], key: keyof T, object: T) => K
): Record<K, T[keyof T]> {
  const result = {} as Record<K, T[keyof T]>;

  for (const key in object) {
    if (Object.prototype.hasOwnProperty.call(object, key)) {
      const newKey = iteratee(object[key], key, object);
      result[newKey] = object[key];
    }
  }

  return result;
}

// Usage examples
const numbers = { a: 1, b: 2, c: 3 };

const squared = mapValues(numbers, (n) => n * n);
console.log(squared); // { a: 1, b: 4, c: 9 }

const prefixed = mapKeys(numbers, (_value, key) => `item_${String(key)}`);
console.log(prefixed); // { item_a: 1, item_b: 2, item_c: 3 }
