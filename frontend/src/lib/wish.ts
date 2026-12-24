/**
 * The product's one sentence in words: how a period, an amount and a result
 * are said. Every screen that answers a wish reads its text from here, so a
 * gap is never "more" in one place and "less" in the next.
 */
import {
  formatLongDate,
  formatPercentValue,
  formatQuantity,
  formatWhole,
  formatWholeLira,
  subtractMonths,
  toISODate,
  TODAY_ISO,
} from './format';

export { parseAmount } from './format';
import { displaySymbol } from './symbols';

/** `you` on the app's own screens, `me` where someone shows theirs to others. */
export type Voice = 'you' | 'me';

/** Ready periods, in months. */
export const PERIODS = [6, 12, 36, 60] as const;

/** Two results closer than this share of the larger one are called the same. */
const SAME = 0.01;

export const periodStart = (months: number, today = new Date()): string =>
  toISODate(subtractMonths(today, months));

/** The ready period that starts on this day, if there is one. */
export const periodOf = (start: string): number | null =>
  PERIODS.find((months) => periodStart(months) === start) ?? null;

/** The buying day: "3 yıl önce" for a ready period, the day itself otherwise. */
export function periodWords(start: string, end: string): string {
  const months = end === TODAY_ISO() ? periodOf(start) : null;
  if (months) return months < 12 ? `${months} ay önce` : `${months / 12} yıl önce`;
  return `${formatLongDate(start)} günü`;
}

/** Prices end on a trading day, a few days before the day they are asked on. */
const PAUSE_MS = 6 * 86_400_000;

/** The selling day, if someone chose one: a period that ran until it was asked has none. */
export function sellWords(end: string, askedOn = TODAY_ISO()): string | null {
  const open = new Date(askedOn).getTime() - new Date(end).getTime() < PAUSE_MS;
  return open ? null : `${formatLongDate(end)} günü`;
}

/**
 * The buying day of a wish read later: a ready period would now start on
 * another day, so the day is always named.
 */
export const pastPeriodWords = (start: string): string => `${formatLongDate(start)} günü`;

export function amountWords(amount: number, type: 'MONEY' | 'QUANTITY'): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'bir tutar';
  return type === 'MONEY' ? formatWholeLira(amount) : `${formatQuantity(amount)} adet`;
}

/** The difference of the two sums as they are printed, so that they add up. */
export const gapOf = (a: number, b: number): number => Math.round(b) - Math.round(a);

export interface Verdict {
  /** The figure on its own, or the verdict when there is nothing to regret. */
  figure: string;
  /** What the figure means. */
  line: string;
  /** Said when the choice that was made turned out to be the better one. */
  relief: string | null;
}

/**
 * What the other choice would have changed. `a` is what the bought share is
 * worth, `b` what the wished one would be; `thatDay` when both are read on a
 * day in the past.
 */
export function verdictOf(
  a: number,
  b: number,
  bought: string,
  { voice = 'you', thatDay = false }: { voice?: Voice; thatDay?: boolean } = {}
): Verdict {
  const gap = gapOf(a, b);
  const you = voice === 'you';
  const more = you ? 'daha fazlanız olurdu' : 'daha fazlam olurdu';
  const less = you ? 'daha azınız olurdu' : 'daha azım olurdu';
  const said = `${gap < 0 ? less : more}${thatDay ? (you ? ', o gün satsaydınız' : ', o gün satsaydım') : ''}.`;
  const size = formatWholeLira(Math.abs(gap));

  if (!thatDay && Math.abs(gap) < SAME * Math.max(a, b, 1))
    return {
      figure: 'Fark Etmezmiş',
      line: gap === 0 ? 'İkisi de aynı yere çıktı.' : `${size} ${said}`,
      relief: null,
    };
  return {
    figure: size,
    line: said,
    relief: gap < 0 && !thatDay ? `İyi ki ${bought} ${you ? 'almışsınız' : 'almışım'}.` : null,
  };
}

/** The same difference as one phrase for a list: "₺67.625 daha fazla". */
export function gapWords(a: number, b: number): string {
  const gap = gapOf(a, b);
  if (Math.abs(gap) < SAME * Math.max(a, b, 1)) return 'Fark etmezmiş';
  return `${formatWholeLira(Math.abs(gap))} daha ${gap < 0 ? 'az' : 'fazla'}`;
}

/** "Keşke %92" or "İyi Ki %70": how often the side that won did so on other days too. */
export function rightWords(rightOf100: number, a: number, b: number): string {
  return gapOf(a, b) < 0 ? `İyi Ki %${100 - rightOf100}` : `Keşke %${rightOf100}`;
}

export interface MonthAnswer {
  lead: string;
  result: string;
  /** Whose land it is: what you own, or what you wish for. */
  tone: 'a' | 'b';
}

/** Names longer than this give way to the symbol, or the sentence would not fit its line. */
const LONG_NAME = 16;
/** A month that moved less than this, in percent, stood still. */
const STILL = 0.05;

/** What the last month would have made of a share, or what you have in it today. */
export function monthAnswer({
  symbol,
  name,
  month,
  currency,
  held,
  hidden,
}: {
  symbol: string;
  name: string;
  /** Closes of about a month, oldest first. */
  month?: number[];
  /** Absent for what has no price of its own: an index, a rate, gold. */
  currency?: string;
  /** Your position; `value` in lira. */
  held?: { quantity: number; value: number; stale: boolean };
  hidden: boolean;
}): MonthAnswer {
  const said = name.replace(/\s/g, '').length > LONG_NAME ? displaySymbol(symbol) : name;
  if (held) {
    if (hidden) return { lead: 'Portföyünüzde', result: `${said} var.`, tone: 'a' };
    return {
      lead: `Portföyünüzde ${formatQuantity(held.quantity)} adet ${said} var,`,
      result: held.stale
        ? 'bugünkü değeri alınamadı.'
        : `bugün ${formatWholeLira(held.value)} ediyor.`,
      tone: 'a',
    };
  }
  const ratio = month && month.length > 1 ? month[month.length - 1] / month[0] : NaN;
  if (!Number.isFinite(ratio))
    return { lead: said, result: 'son 1 ay verisi alınamadı.', tone: 'b' };
  if (!currency) {
    const change = (ratio - 1) * 100;
    const size = formatPercentValue(Math.abs(change));
    return {
      lead: `${said} son 1 ayda`,
      result:
        Math.abs(change) < STILL
          ? 'yerinde saydı.'
          : `${size} ${change > 0 ? 'arttı' : 'geriledi'}.`,
      tone: 'b',
    };
  }
  const amount = currency === 'TRY' ? 10_000 : 1_000;
  return {
    lead: `1 ay önce ${formatWhole(amount, currency)} ile ${said} alsaydınız`,
    result: `bugün ${formatWhole(amount * ratio, currency)} olurdu.`,
    tone: 'b',
  };
}
