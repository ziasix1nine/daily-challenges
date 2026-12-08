/**
 * formatRelativeTime – Human-friendly relative time formatter.
 *
 * Returns strings like "just now", "5 minutes ago", "in 2 hours",
 * "yesterday", "3 days ago", etc. Uses the Intl.RelativeTimeFormat
 * API under the hood when available, with a small fallback.
 *
 * @example
 * formatRelativeTime(new Date(Date.now() - 60_000)); // "1 minute ago"
 * formatRelativeTime(Date.now() + 3_600_000);       // "in 1 hour"
 * formatRelativeTime(new Date(), { locale: 'es' }); // localized output
 */

export interface FormatRelativeTimeOptions {
  /** BCP 47 language tag. Defaults to the runtime default. */
  locale?: string;
  /** Custom "now" timestamp (ms). Useful for testing. */
  now?: number;
  /** Style: 'long' | 'short' | 'narrow'. Default 'long'. */
  style?: 'long' | 'short' | 'narrow';
}

const UNITS: { unit: Intl.RelativeTimeFormatUnit; ms: number }[] = [
  { unit: 'year', ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: 'month', ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: 'week', ms: 7 * 24 * 60 * 60 * 1000 },
  { unit: 'day', ms: 24 * 60 * 60 * 1000 },
  { unit: 'hour', ms: 60 * 60 * 1000 },
  { unit: 'minute', ms: 60 * 1000 },
  { unit: 'second', ms: 1000 },
];

export function formatRelativeTime(
  date: Date | number,
  options: FormatRelativeTimeOptions = {}
): string {
  const {
    locale,
    now = Date.now(),
    style = 'long',
  } = options;

  const timestamp = typeof date === 'number' ? date : date.getTime();
  const diff = timestamp - now;
  const absDiff = Math.abs(diff);

  // "just now" for very small differences
  if (absDiff < 10_000) {
    return diff >= 0 ? 'in a few seconds' : 'just now';
  }

  for (const { unit, ms } of UNITS) {
    if (absDiff >= ms || unit === 'second') {
      const value = Math.round(diff / ms);

      if (typeof Intl !== 'undefined' && Intl.RelativeTimeFormat) {
        const rtf = new Intl.RelativeTimeFormat(locale, {
          numeric: 'auto',
          style,
        });
        return rtf.format(value, unit);
      }

      // Fallback (English only)
      const abs = Math.abs(value);
      const unitStr = abs === 1 ? unit : `${unit}s`;
      return value > 0
        ? `in ${abs} ${unitStr}`
        : `${abs} ${unitStr} ago`;
    }
  }

  return 'just now';
}

// ——— Usage example ———
/*
console.log(formatRelativeTime(Date.now() - 45_000));
// → "1 minute ago"

console.log(formatRelativeTime(Date.now() + 86_400_000));
// → "tomorrow"

console.log(formatRelativeTime(new Date('2026-12-01'), { locale: 'fr' }));
// → localized French relative string
*/
