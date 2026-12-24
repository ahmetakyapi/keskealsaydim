/**
 * Number, money and date formatting for the Turkish locale.
 *
 * Two rules drive the API here:
 *   1. A signed value must render its sign next to the number, never after a
 *      currency symbol — `-₺1.234,00`, not `₺-1.234,00`.
 *   2. A function either adds the sign or it does not, and its name says
 *      which. Callers were double-prefixing `+` because `formatPercent`
 *      already added one.
 */

export const BASE_CURRENCY = 'TRY';

const CURRENCY_SYMBOLS: Record<string, string> = {
  TRY: '₺',
  USD: '$',
  EUR: '€',
  GBP: '£',
  GBX: 'p',
  CHF: 'CHF',
  JPY: '¥',
};

function toFinite(value: unknown, fallback = 0): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

/**
 * Building an Intl formatter costs far more than using one, and the landing
 * race formats five amounts on every scroll frame. One per option set is kept.
 */
const formatters = new Map<string, Intl.NumberFormat>();
function numberFormat(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(options);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('tr-TR', options);
    formatters.set(key, formatter);
  }
  return formatter;
}

export function currencySymbol(currency = BASE_CURRENCY): string {
  return CURRENCY_SYMBOLS[currency.toUpperCase()] ?? currency.toUpperCase();
}

/** Absolute money value with the currency symbol, no sign handling. */
export function formatCurrency(value: number, currency = BASE_CURRENCY): string {
  const safe = toFinite(value);
  const code = currency.toUpperCase();

  // GBX (pence) is not an ISO currency; Intl throws on it.
  if (!/^[A-Z]{3}$/.test(code) || code === 'GBX') {
    return `${formatNumber(safe)} ${currencySymbol(code)}`;
  }

  try {
    return numberFormat({
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currencySymbol(code)}${formatNumber(safe)}`;
  }
}

/** Rounded money for headlines, where kuruş is noise: "₺10.000", "$1.042". */
export function formatWhole(value: number, currency = BASE_CURRENCY): string {
  return formatCurrency(Math.round(value), currency).replace(/,00(?=$|\s)/, '');
}

export const formatWholeLira = (value: number): string => formatWhole(value);

/**
 * Money with an explicit sign in front of the symbol. Use for profit/loss,
 * daily change and any figure whose direction matters.
 */
export function formatSignedCurrency(value: number, currency = BASE_CURRENCY): string {
  const safe = toFinite(value);
  // "+₺0,00" claims a gain that is not there.
  if (Math.abs(safe) < 0.005) return formatCurrency(0, currency);
  const sign = safe < 0 ? '−' : '+';
  return `${sign}${formatCurrency(Math.abs(safe), currency)}`;
}

export function formatNumber(value: number, decimals = 2): string {
  return numberFormat({
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(toFinite(value));
}

/** A share count: whole numbers stay whole, fractions keep what they need. */
export function formatQuantity(value: number): string {
  return numberFormat({ maximumFractionDigits: 4 }).format(toFinite(value));
}

/**
 * A number someone typed, or NaN when it cannot be read for certain. A comma is
 * always the decimal sign. A dot separates thousands when it stands in groups
 * of three ("1.250") and is a decimal point otherwise ("312.4", "0.125"), as
 * English keyboards write it. Anything else is not guessed at.
 */
export function parseAmount(text: string): number {
  const typed = text.replace(/[\s₺$€£¥]/g, '');
  if (!/\d/.test(typed)) return Number.NaN;
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(typed))
    return Number(typed.replace(/\./g, '').replace(',', '.'));
  if (/^\d*[.,]?\d*$/.test(typed)) return Number(typed.replace(',', '.'));
  return Number.NaN;
}

/** The same number as it is written into a field: "1.250,5". Empty for none. */
export function formatForInput(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return '';
  return numberFormat({ maximumFractionDigits: 8 }).format(value);
}

/** Share prices need more precision than money totals for penny stocks. */
export function formatPrice(value: number, currency = BASE_CURRENCY): string {
  const safe = toFinite(value);
  const decimals = Math.abs(safe) > 0 && Math.abs(safe) < 1 ? 4 : 2;
  const code = currency.toUpperCase();

  if (!/^[A-Z]{3}$/.test(code) || code === 'GBX') {
    return `${formatNumber(safe, decimals)} ${currencySymbol(code)}`;
  }

  try {
    return numberFormat({
      style: 'currency',
      currency: code,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
  } catch {
    return `${currencySymbol(code)}${formatNumber(safe, decimals)}`;
  }
}

/** Percentage WITH a leading sign. Never prefix `+` at the call site. */
export function formatPercent(value: number, decimals = 2): string {
  const safe = toFinite(value);
  if (Math.abs(safe) < 0.5 * 10 ** -decimals) return `%${formatNumber(0, decimals)}`;
  const sign = safe < 0 ? '−' : '+';
  return `${sign}%${formatNumber(Math.abs(safe), decimals)}`;
}

/** Percentage without a sign, for when direction is shown by colour or icon. */
export function formatPercentValue(value: number, decimals = 2): string {
  return `%${formatNumber(toFinite(value), decimals)}`;
}

export function formatCompact(value: number): string {
  const safe = toFinite(value);
  try {
    return numberFormat({
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits: 1,
    }).format(safe);
  } catch {
    const abs = Math.abs(safe);
    const units = [
      { threshold: 1e12, suffix: 'Tn' },
      { threshold: 1e9, suffix: 'Mr' },
      { threshold: 1e6, suffix: 'Mn' },
      { threshold: 1e3, suffix: 'B' },
    ];
    for (const unit of units) {
      if (abs >= unit.threshold) {
        return `${formatNumber(safe / unit.threshold, 1)} ${unit.suffix}`;
      }
    }
    return formatNumber(safe, 0);
  }
}

export function formatCompactCurrency(value: number, currency = BASE_CURRENCY): string {
  return `${currencySymbol(currency)}${formatCompact(value)}`;
}

// ── Dates ───────────────────────────────────────────────────────────────────

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatLongDate(value: string | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value: string | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatTime(value: string | Date): string {
  const date = toDate(value);
  if (!date) return '—';
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(value: string | Date, now: Date = new Date()): string {
  const date = toDate(value);
  if (!date) return '—';

  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  // Clocks a moment apart are still "just now", not a date in the future.
  if (seconds < -60) return formatDateTime(date);
  if (seconds < 45) return 'Az önce';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} dakika önce`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} saat önce`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} gün önce`;
  return formatDate(date);
}

/** `2026-08-16` in local time — the format every API date field expects. */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const TODAY_ISO = (): string => toISODate(new Date());

/**
 * Subtracts months without the end-of-month overflow `setMonth` produces
 * (31 Mart − 1 ay would otherwise land on 3 Mart).
 */
export function subtractMonths(date: Date, months: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth() - months, 1);
  const lastDayOfTargetMonth = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(date.getDate(), lastDayOfTargetMonth));
  return result;
}

export function subtractYears(date: Date, years: number): Date {
  return subtractMonths(date, years * 12);
}

// ── Direction helpers ───────────────────────────────────────────────────────

export type Direction = 'up' | 'down' | 'flat';

export function directionOf(value: number, epsilon = 1e-9): Direction {
  const safe = toFinite(value);
  if (safe > epsilon) return 'up';
  if (safe < -epsilon) return 'down';
  return 'flat';
}

export function changeTextClass(value: number): string {
  switch (directionOf(value)) {
    case 'up':
      return 'text-success';
    case 'down':
      return 'text-danger';
    default:
      return 'text-muted-foreground';
  }
}

/** "Güncelleme: az önce"; the relative time continues a sentence here. */
export function updatedLabel(updatedAt: number, now: Date): string {
  return `Güncelleme: ${formatRelativeTime(new Date(updatedAt), now).toLocaleLowerCase('tr-TR')}`;
}
