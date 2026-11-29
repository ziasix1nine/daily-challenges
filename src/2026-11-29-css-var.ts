/**
 * CSS Custom Properties (CSS Variables) helpers.
 *
 * Useful for dynamically reading and writing design tokens from JavaScript
 * without scattering getComputedStyle / setProperty calls.
 */

export interface CssVarOptions {
  /** Element to read/write against. Defaults to document.documentElement. */
  element?: Element | null;
  /** Whether to force a unit (e.g. "px") when setting numeric values. */
  unit?: string;
}

const defaultElement = (): Element =>
  typeof document !== "undefined" ? document.documentElement : ({} as Element);

/**
 * Read a CSS custom property.
 *
 * @example
 * const primary = getCssVar("--color-primary");
 * const spacing = getCssVar("--spacing-md", { element: someNode });
 */
export function getCssVar(name: string, options: CssVarOptions = {}): string {
  const el = options.element ?? defaultElement();
  if (!el || typeof getComputedStyle === "undefined") return "";

  const value = getComputedStyle(el).getPropertyValue(name).trim();
  return value;
}

/**
 * Set a CSS custom property.
 *
 * @example
 * setCssVar("--color-primary", "#3b82f6");
 * setCssVar("--sidebar-width", 280, { unit: "px" });
 */
export function setCssVar(
  name: string,
  value: string | number,
  options: CssVarOptions = {}
): void {
  const el = options.element ?? defaultElement();
  if (!el || !("style" in el)) return;

  const finalValue =
    typeof value === "number" && options.unit ? `${value}${options.unit}` : String(value);

  (el as HTMLElement).style.setProperty(name, finalValue);
}

/**
 * Remove a CSS custom property.
 */
export function removeCssVar(name: string, options: CssVarOptions = {}): void {
  const el = options.element ?? defaultElement();
  if (!el || !("style" in el)) return;
  (el as HTMLElement).style.removeProperty(name);
}

/**
 * Batch update multiple CSS variables at once.
 *
 * @example
 * setCssVars({
 *   "--color-primary": "#3b82f6",
 *   "--radius": 8,
 * }, { unit: "px" }); // only applies unit to numeric values
 */
export function setCssVars(
  vars: Record<string, string | number>,
  options: CssVarOptions = {}
): void {
  for (const [name, value] of Object.entries(vars)) {
    setCssVar(name, value, options);
  }
}

// Usage example:
if (typeof window !== "undefined") {
  // Read
  console.log(getCssVar("--color-primary"));

  // Write
  setCssVar("--sidebar-width", 320, { unit: "px" });

  // Batch
  setCssVars({
    "--color-bg": "#0f172a",
    "--color-fg": "#f8fafc",
  });
}
