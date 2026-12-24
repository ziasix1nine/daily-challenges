/**
 * Creates an object composed of keys generated from the results of running each element
 * of collection through iteratee. The corresponding value of each key is the last element
 * responsible for generating the key.
 *
 * @template T
 * @param array - The array to iterate over.
 * @param iteratee - The iteratee to transform keys. Can be a property name or a function.
 * @returns An object with keys derived from iteratee and values from the array.
 *
 * @example
 * const users = [
 *   { id: 'a1', name: 'Alice' },
 *   { id: 'b2', name: 'Bob' },
 * ];
 * keyBy(users, 'id');
 * // => { a1: { id: 'a1', name: 'Alice' }, b2: { id: 'b2', name: 'Bob' } }
 *
 * keyBy(users, (user) => user.name.toLowerCase());
 * // => { alice: { id: 'a1', name: 'Alice' }, bob: { id: 'b2', name: 'Bob' } }
 */
export function keyBy<T extends Record<string, unknown>>(array: readonly T[], iteratee: keyof T | ((item: T) => string | number)): Record<string, T> {
  const result: Record<string, T> = {};

  for (const item of array) {
    const key = typeof iteratee === 'function' ? iteratee(item) : item[iteratee];
    if (key != null) {
      result[String(key)] = item;
    }
  }

  return result;
}

// Usage example:
const people = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 1, name: 'Charlie' }, // last one wins for duplicate keys
];

console.log(keyBy(people, 'id'));
// { '1': { id: 1, name: 'Charlie' }, '2': { id: 2, name: 'Bob' } }

console.log(keyBy(people, (p) => p.name[0]));
// { A: { id: 1, name: 'Alice' }, B: { id: 2, name: 'Bob' }, C: { id: 1, name: 'Charlie' } }
