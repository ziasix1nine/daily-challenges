/**
 * Deeply omits values from an object by path (dot-notation or array of keys).
 * Does not mutate the original object.
 *
 * @example
 * const obj = { user: { name: 'Ada', password: 'secret' }, meta: { id: 1 } };
 * deepOmit(obj, ['user.password']);
 * // => { user: { name: 'Ada' }, meta: { id: 1 } }
 *
 * deepOmit(obj, [['user', 'password'], 'meta.id']);
 * // => { user: { name: 'Ada' }, meta: {} }
 */

export type Path = string | (string | number)[];

function toPath(path: Path): (string | number)[] {
  if (Array.isArray(path)) return path;
  return path
    .split('.')
    .filter(Boolean)
    .map((segment) => {
      const asNumber = Number(segment);
      return Number.isInteger(asNumber) && String(asNumber) === segment ? asNumber : segment;
    });
}

function omitPath<T>(source: T, path: (string | number)[]): T {
  if (path.length === 0 || source == null || typeof source !== 'object') {
    return source;
  }

  const [head, ...rest] = path;
  const isArray = Array.isArray(source);
  const result: any = isArray ? [...source] : { ...source };

  if (rest.length === 0) {
    if (isArray && typeof head === 'number') {
      result.splice(head, 1);
    } else {
      delete result[head as string];
    }
    return result;
  }

  if (!(head in result) && !(isArray && typeof head === 'number' && head < result.length)) {
    return result;
  }

  result[head] = omitPath(result[head], rest);
  return result;
}

export function deepOmit<T>(source: T, paths: Path | Path[]): T {
  const pathList = Array.isArray(paths) && !Array.isArray((paths as any)[0]) && typeof (paths as any)[0] !== 'string'
    ? [paths as Path]
    : (Array.isArray(paths) ? paths : [paths]) as Path[];

  // Normalize: if someone passes a single path array like ['user', 'password']
  const normalized = pathList.map((p) => toPath(p));

  return normalized.reduce((acc, path) => omitPath(acc, path), source);
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  const data = {
    user: { name: 'Ada', credentials: { password: 'secret', token: 'abc' } },
    settings: { theme: 'dark', apiKey: 'xyz' },
  };

  const cleaned = deepOmit(data, [
    'user.credentials.password',
    ['settings', 'apiKey'],
  ]);
  // console.log(cleaned);
}
