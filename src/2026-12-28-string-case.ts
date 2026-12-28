/**
 * Converts a string to camelCase.
 * Handles kebab-case, snake_case, and space-separated strings.
 *
 * @param {string} str - The input string
 * @returns {string} camelCase version
 *
 * @example
 * toCamelCase('hello-world') // => 'helloWorld'
 * toCamelCase('hello_world') // => 'helloWorld'
 * toCamelCase('Hello World') // => 'helloWorld'
 */
export function toCamelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^[A-Z]/, (c) => c.toLowerCase());
}

/**
 * Converts a string to PascalCase.
 *
 * @param {string} str - The input string
 * @returns {string} PascalCase version
 *
 * @example
 * toPascalCase('hello-world') // => 'HelloWorld'
 */
export function toPascalCase(str: string): string {
  const camel = toCamelCase(str);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

/**
 * Converts a string to kebab-case.
 *
 * @param {string} str - The input string
 * @returns {string} kebab-case version
 *
 * @example
 * toKebabCase('helloWorld') // => 'hello-world'
 * toKebabCase('Hello World') // => 'hello-world'
 */
export function toKebabCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * Converts a string to snake_case.
 *
 * @param {string} str - The input string
 * @returns {string} snake_case version
 *
 * @example
 * toSnakeCase('helloWorld') // => 'hello_world'
 */
export function toSnakeCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toLowerCase();
}

/**
 * Converts a string to CONSTANT_CASE (upper snake_case).
 *
 * @param {string} str - The input string
 * @returns {string} CONSTANT_CASE version
 *
 * @example
 * toConstantCase('helloWorld') // => 'HELLO_WORLD'
 */
export function toConstantCase(str: string): string {
  return toSnakeCase(str).toUpperCase();
}

// Usage example
if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
  console.log(toCamelCase('hello-world_test'));
  console.log(toPascalCase('user name'));
  console.log(toKebabCase('helloWorldTest'));
  console.log(toSnakeCase('helloWorld'));
  console.log(toConstantCase('hello-world'));
}
