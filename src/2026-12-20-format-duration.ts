/**
 * Formats a duration in milliseconds into a human-readable string.
 * Supports various units and customizable precision.
 *
 * @param ms - Duration in milliseconds
 * @param options - Formatting options
 * @param options.units - Which units to include (default: ['d', 'h', 'm', 's'])
 * @param options.short - Use short unit labels (default: true)
 * @param options.maxUnits - Maximum number of units to display (default: 2)
 *
 * @returns Formatted duration string, e.g. "2h 15m" or "45s"
 *
 * @example
 * formatDuration(90000); // "1m 30s"
 * formatDuration(3661000, { maxUnits: 3 }); // "1h 1m 1s"
 * formatDuration(86400000, { short: false }); // "1 day"
 */

export interface FormatDurationOptions {
  units?: Array<'d' | 'h' | 'm' | 's' | 'ms'>;
  short?: boolean;
  maxUnits?: number;
  separator?: string;
}

const UNIT_MS: Record<string, number> = {
  d: 86_400_000,
  h: 3_600_000,
  m: 60_000,
  s: 1_000,
  ms: 1,
};

const UNIT_LABELS: Record<string, { short: string; long: string }> = {
  d: { short: 'd', long: 'day' },
  h: { short: 'h', long: 'hour' },
  m: { short: 'm', long: 'minute' },
  s: { short: 's', long: 'second' },
  ms: { short: 'ms', long: 'millisecond' },
};

export function formatDuration(
  ms: number,
  options: FormatDurationOptions = {}
): string {
  const {
    units = ['d', 'h', 'm', 's'],
    short = true,
    maxUnits = 2,
    separator = ' ',
  } = options;

  if (ms < 0) ms = 0;
  if (ms === 0) return short ? '0s' : '0 seconds';

  const parts: string[] = [];
  let remaining = ms;

  for (const unit of units) {
    if (parts.length >= maxUnits) break;

    const unitMs = UNIT_MS[unit];
    if (!unitMs) continue;

    const value = Math.floor(remaining / unitMs);
    if (value > 0) {
      const labels = UNIT_LABELS[unit];
      const label = short
        ? labels.short
        : `${labels.long}${value === 1 ? '' : 's'}`;
      parts.push(short ? `${value}${label}` : `${value} ${label}`);
      remaining %= unitMs;
    }
  }

  if (parts.length === 0) {
    // Fallback for very small values when ms unit not included
    const label = short ? 'ms' : 'milliseconds';
    return short ? `${Math.round(ms)}${label}` : `${Math.round(ms)} ${label}`;
  }

  return parts.join(separator);
}

// Usage examples:
// console.log(formatDuration(90_000));                    // "1m 30s"
// console.log(formatDuration(3_661_000, { maxUnits: 3 })); // "1h 1m 1s"
// console.log(formatDuration(86_400_000, { short: false })); // "1 day"
// console.log(formatDuration(500, { units: ['ms'] }));      // "500ms"
