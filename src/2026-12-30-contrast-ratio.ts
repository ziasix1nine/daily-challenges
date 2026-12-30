/**
 * Utilities for calculating color contrast ratio according to WCAG guidelines.
 *
 * Helps ensure accessible color combinations (minimum 4.5:1 for normal text, 3:1 for large text).
 *
 * @example
 * ```ts
 * import { getContrastRatio, meetsWCAG } from './contrast-ratio';
 *
 * const ratio = getContrastRatio('#000000', '#ffffff'); // 21
 * console.log(meetsWCAG('#000000', '#ffffff', 'AA')); // true
 * ```
 */

type RGB = [number, number, number];

/**
 * Parse a hex color string into RGB components.
 * Supports #RGB, #RRGGBB, and #RRGGBBAA (alpha ignored).
 */
function hexToRgb(hex: string): RGB | null {
  const clean = hex.replace(/^#/, '');
  if (![3, 6, 8].includes(clean.length)) return null;

  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.slice(0, 6);

  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return null;

  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Relative luminance of an RGB color (sRGB).
 * Formula from WCAG 2.x.
 */
function getLuminance([r, g, b]: RGB): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calculate the contrast ratio between two colors.
 * @returns Ratio from 1 to 21, or null if colors are invalid.
 */
export function getContrastRatio(color1: string, color2: string): number | null {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  if (!rgb1 || !rgb2) return null;

  const lum1 = getLuminance(rgb1);
  const lum2 = getLuminance(rgb2);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

export type WCAGLevel = 'AA' | 'AAA' | 'AA-large' | 'AAA-large';

/**
 * Check if a color pair meets a WCAG contrast requirement.
 * - AA / AAA: normal text
 * - AA-large / AAA-large: large text (≥18pt or ≥14pt bold)
 */
export function meetsWCAG(
  foreground: string,
  background: string,
  level: WCAGLevel = 'AA'
): boolean {
  const ratio = getContrastRatio(foreground, background);
  if (ratio === null) return false;

  const thresholds: Record<WCAGLevel, number> = {
    AA: 4.5,
    AAA: 7,
    'AA-large': 3,
    'AAA-large': 4.5,
  };

  return ratio >= thresholds[level];
}

// Example usage:
// console.log(getContrastRatio('#1a1a1a', '#ffffff')); // ~15.9
// console.log(meetsWCAG('#1a1a1a', '#ffffff', 'AAA')); // true
// console.log(meetsWCAG('#777777', '#ffffff', 'AA')); // false
