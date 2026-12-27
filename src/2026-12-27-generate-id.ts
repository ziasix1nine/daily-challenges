/**
 * Generates a simple unique identifier suitable for UI keys, temporary IDs, etc.
 * Combines a timestamp and random characters. Not cryptographically secure.
 *
 * @param {string} [prefix=''] - Optional prefix for the ID
 * @returns {string} A unique string ID
 *
 * @example
 * generateId();           // => 'lq8k2p-x7f9a3'
 * generateId('user');     // => 'user-lq8k2p-x7f9a3'
 * generateId('item');     // => 'item-lq8k2q-m2b4c1'
 */
export function generateId(prefix = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8);
  const id = `${timestamp}-${random}`;
  return prefix ? `${prefix}-${id}` : id;
}

/**
 * Creates an ID generator with an incrementing counter for stronger uniqueness
 * within a session (useful when many IDs are created in quick succession).
 *
 * @param {string} [prefix=''] - Optional prefix
 * @returns {() => string} A function that generates unique IDs
 *
 * @example
 * const nextId = createIdGenerator('row');
 * nextId(); // 'row-1-lq8k2p'
 * nextId(); // 'row-2-lq8k2q'
 */
export function createIdGenerator(prefix = ''): () => string {
  let counter = 0;
  return () => {
    counter += 1;
    const timestamp = Date.now().toString(36);
    const base = `${counter}-${timestamp}`;
    return prefix ? `${prefix}-${base}` : base;
  };
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  console.log('generateId():', generateId());
  console.log('generateId("btn"):', generateId('btn'));

  const next = createIdGenerator('item');
  console.log(next(), next(), next());
}
