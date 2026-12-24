// Goes to the end of lib/alerts.ts, below distanceToTarget.
import type { AlertDirection } from '@/types';

export interface DayRange {
  day: string;
  high: number;
  low: number;
  close: number;
}

/** The side the price has to come from; null when it is already there. */
export function directionFor(target: number, now: number): AlertDirection | null {
  if (!(target > 0) || !(now > 0)) return null;
  if (Math.abs(target / now - 1) < 0.001) return null;
  return target > now ? 'ABOVE' : 'BELOW';
}

/** The step a price is set in: 5 of its third digit. 340 → 5, 48.640 → 500. */
export function priceStep(price: number): number {
  return 5 * 10 ** (Math.floor(Math.log10(price)) - 2);
}

/** A round target near `price * (1 + percent / 100)`: 340,25 + %10 → 375. */
export function niceTarget(price: number, percent: number): number {
  const wanted = price * (1 + percent / 100);
  const step = priceStep(price);
  return Number((Math.round(wanted / step) * step).toFixed(6));
}

/** The best day of a range for one side: highest high, or lowest low. */
export function extremeOf(
  days: DayRange[],
  direction: AlertDirection
): { day: string; price: number } | null {
  let best: { day: string; price: number } | null = null;
  for (const { day, high, low } of days) {
    const price = direction === 'ABOVE' ? high : low;
    if (!(price > 0)) continue;
    if (!best || (direction === 'ABOVE' ? price > best.price : price < best.price))
      best = { day, price };
  }
  return best;
}
const reached = (day: DayRange, target: number, direction: AlertDirection) =>
  direction === 'ABOVE' ? day.high >= target : day.low > 0 && day.low <= target;

export type AlarmFact =
  | { kind: 'missed'; day: string; price: number }
  | { kind: 'last'; day: string; price: number }
  | { kind: 'never'; day: string; price: number };

/** The one thing the last year says about a target. `today` itself is left out. */
export function alarmFact(
  days: DayRange[],
  target: number,
  direction: AlertDirection,
  createdDay: string,
  today: string
): AlarmFact | null {
  const past = days.filter((day) => day.day < today);
  const missed = extremeOf(
    past.filter((day) => day.day > createdDay && reached(day, target, direction)),
    direction
  );
  if (missed) return { kind: 'missed', ...missed };
  for (let index = past.length - 1; index >= 0; index -= 1) {
    if (reached(past[index], target, direction))
      return {
        kind: 'last',
        day: past[index].day,
        price: direction === 'ABOVE' ? past[index].high : past[index].low,
      };
  }
  const best = extremeOf(past, direction);
  return best && { kind: 'never', ...best };
}

export interface AlarmScale {
  height: number;
  low: number;
  high: number;
  perLog: number;
  broken: boolean;
}
/** Height of a small alarm drawing, and whether the target needs a broken scale. */
export function alarmScale(
  prices: number[],
  target: number,
  perLog = 130,
  min = 44,
  max = 112
): AlarmScale {
  const pad = 12;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const all = Math.log(Math.max(high, target) / Math.min(low, target));
  const need = perLog * all + pad;
  const own = { low: Math.min(low, target), high: Math.max(high, target), broken: false };
  if (need <= max) return { ...own, height: Math.round(Math.max(min, need)), perLog };
  // A target the year itself reached is never cut off: that would draw it past the peak.
  const inside = target >= low && target <= high;
  if (inside || (max - pad) / all >= perLog * 0.6)
    return { ...own, height: max, perLog: (max - pad) / all };
  const year = Math.log(high / low);
  const height = Math.round(Math.min(max, Math.max(min, perLog * year + pad + 18)));
  return {
    low,
    high,
    broken: true,
    height,
    perLog: year > 0 ? Math.min(perLog, (height - pad - 18) / year) : perLog,
  };
}

/** How many of the priced rings would show a profit today, as printed (one decimal). */
export function ringRecord(changes: Array<number | null>): { priced: number; up: number } {
  const priced = changes.filter((change): change is number => change !== null);
  return {
    priced: priced.length,
    up: priced.filter((change) => Math.round(change * 10) > 0).length,
  };
}

/** One notch of the draggable line: 340 → 1, 48.640 → 100, 7,36 → 0,01. */
export function dragStep(price: number): number {
  return Number((10 ** (Math.floor(Math.log10(price)) - 2)).toFixed(8));
}

/** The last day an alarm is alive, from the instant it ends. UTC, as it is stored. */
export function lastDayOf(expiresAt: string): string {
  return new Date(Date.parse(expiresAt) - 1000).toISOString().slice(0, 10);
}

export interface AlarmFrame {
  /** Where today stands. To its right is the wait. */
  now: number;
  /** Bottom of the ground, above the row of dates. */
  floor: number;
  y: (price: number) => number;
  priceAt: (y: number) => number;
}

/** The open alarm: a year of prices on the left, the empty wait on the right. */
export function alarmFrame({
  width,
  height,
  prices,
  fit,
  room = 0,
}: {
  width: number;
  height: number;
  prices: number[];
  /** The target the scale has to hold; today's price is the last of `prices`. */
  fit: number;
  /** Extra range on both sides, so a line that is dragged has somewhere to go. */
  room?: number;
}): AlarmFrame {
  const wait = width < 420 ? 124 : Math.min(208, Math.max(168, Math.round(width * 0.28)));
  // Not from the alarm's direction: that can turn round in the middle of a drag.
  const [top, bottom] = fit > prices[prices.length - 1] ? [26, 44] : [18, 50];
  const low = Math.log(Math.min(fit, ...prices));
  const high = Math.log(Math.max(fit, ...prices));
  const spare = (high - low || 0.1) * room;
  const perLog = (height - top - bottom) / (high - low + spare * 2 || 0.1);
  const y = (price: number) => top + (high + spare - Math.log(price)) * perLog;
  return {
    now: width - wait,
    floor: height - 26,
    y,
    priceAt: (at) => Math.exp(high + spare - (at - top) / perLog),
  };
}

/** Where the gap's figure goes. Below 36px there is no room for a bracket. */
export function gapFigure(now: number, target: number, size: number) {
  const block = size + 24;
  const middle = (now + target) / 2 - block / 2;
  return {
    bracket: Math.abs(now - target) >= 36,
    // 18 keeps the figure clear of the bell at the end of the shelf.
    top: target < now ? Math.max(middle, target + 18) : Math.min(middle, target - 18 - block),
  };
}

/**
 * The price a ring is counted from. Histories are rewritten after a split or a
 * bonus issue, a stored ring price is not: when it lies outside that day's own
 * range the day's close, already in today's shares, takes its place.
 */
export function ringPrice(
  days: DayRange[],
  day: string,
  rang: number
): { price: number; split: boolean } {
  const bar = days.find((one) => one.day >= day);
  if (!bar || !(bar.low > 0)) return { price: rang, split: false };
  const same = rang >= bar.low * 0.97 && rang <= bar.high * 1.03;
  return same ? { price: rang, split: false } : { price: bar.close, split: true };
}
