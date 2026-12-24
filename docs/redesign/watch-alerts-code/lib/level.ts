/**
 * One line against one level: the day you began watching, the price an alarm
 * waits for, the price it rang at. Dates and geometry only, so it is testable
 * without a DOM.
 */

import { linePath } from './spark';

/** A close on a calendar day, `YYYY-MM-DD`, oldest first. */
export interface DayPrice {
  day: string;
  price: number;
}

/** Whole calendar days. Read as UTC midnights, so a clock change adds no hour. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** 0.5 gives recent days more room; 1 is a plain linear axis. */
export const LENS = 0.5;

/** Where a day sits on the ruler: 1 is today, 0 is `span` days ago. */
export function timeShare(daysAgo: number, span: number, lens = LENS): number {
  return 1 - (Math.min(Math.max(daysAgo, 0), span) / span) ** lens;
}

/** The day under a point of the ruler; the inverse of `timeShare`. */
export function daysAtShare(share: number, span: number, lens = LENS): number {
  return Math.round(Math.min(1, Math.max(0, 1 - share)) ** (1 / lens) * span);
}

/** Index of the first close on or after a day; -1 when none has come yet. */
export function startOn(series: DayPrice[], day: string): number {
  return series.findIndex((point) => point.day >= day);
}

/**
 * Closes in lira, each at that day's rate; a day without one keeps the last.
 * Only ratios are read from the result, so pence need no dividing.
 */
export function toLira(prices: DayPrice[], rates: DayPrice[]): DayPrice[] {
  if (rates.length === 0) return [];
  let at = 0;
  return prices.map(({ day, price }) => {
    while (at + 1 < rates.length && rates[at + 1].day <= day) at += 1;
    return { day, price: price * rates[at].price };
  });
}

/** The live price as today's point: replaces today's bar or follows the last. */
export function withLive(series: DayPrice[], price: number | null, today: string): DayPrice[] {
  if (price === null || !(price > 0) || series.length === 0) return series;
  const kept = series[series.length - 1].day >= today ? series.slice(0, -1) : series;
  return [...kept, { day: today, price }];
}

/** `count` calendar days before a day. */
export function dayBefore(day: string, count: number): string {
  return new Date(Date.parse(day) - count * 86_400_000).toISOString().slice(0, 10);
}

export type Move =
  { kind: 'moved'; start: number; change: number } | { kind: 'new' } | { kind: 'absent' };

/** How a line moved since a day: in percent, or why it cannot be said. */
export function moveSince(series: DayPrice[], day: string): Move {
  const start = startOn(series, day);
  if (start < 0 || start === series.length - 1) return { kind: 'new' };
  // Longer than any holiday: the share was not traded yet.
  if (daysBetween(day, series[start].day) > 10) return { kind: 'absent' };
  const change = (series[series.length - 1].price / series[start].price - 1) * 100;
  return { kind: 'moved', start, change };
}

export interface LaneScale {
  height: number;
  /** Pixels per unit of ln(price). */
  perLog: number;
  /** Drawn smaller than the other rows, so it may not be compared by eye. */
  own: boolean;
}

/** One scale for the whole list: the same rise is the same height in each row. */
export function laneScale(prices: number[], perLog: number, min: number, max: number): LaneScale {
  const pad = 10;
  const spread = Math.log(Math.max(...prices) / Math.min(...prices));
  const need = perLog * spread + pad;
  if (need <= max) return { height: Math.ceil(Math.max(min, need)), perLog, own: false };
  const fit = (max - pad) / spread;
  return { height: max, perLog: fit, own: fit < perLog * 0.95 };
}

/** What the same money, split equally, would be today. Null before the first. */
export function equalSplit(growth: number[], amount = 10_000): number | null {
  if (growth.length === 0) return null;
  return (growth.reduce((sum, value) => sum + value, 0) / growth.length) * amount;
}

export interface LanePoint {
  day: string;
  x: number;
  y: number;
}

/** Price to pixels inside one lane; the middle of the range is its middle. */
export function laneY(
  series: DayPrice[],
  { height, perLog }: LaneScale
): (price: number) => number {
  const prices = series.map(({ price }) => price);
  const middle = Math.log(Math.max(...prices) * Math.min(...prices)) / 2;
  return (price) => height / 2 - (Math.log(price) - middle) * perLog;
}

/** Closes on screen: time on the page's ruler, price on the page's log scale. */
export function lanePoints(
  series: DayPrice[],
  { today, span, width, scale }: { today: string; span: number; width: number; scale: LaneScale }
): LanePoint[] {
  const y = laneY(series, scale);
  return series.map(({ day, price }) => ({
    day,
    x: timeShare(daysBetween(day, today), span) * width,
    y: y(price),
  }));
}

/**
 * The line, and the line closed along the floor and along the ceiling. None of
 * the three depends on the start day, so dragging it only moves two clip boxes.
 */
export function lanePaths(points: Array<{ x: number; y: number }>, floor: number) {
  const line = linePath(points.map(({ x, y }) => [x, y]));
  const from = points[0].x.toFixed(1);
  const to = points[points.length - 1].x.toFixed(1);
  return {
    line,
    floor: `${line}L${to} ${floor}L${from} ${floor}Z`,
    ceiling: `${line}L${to} 0L${from} 0Z`,
  };
}

const PAIRED = new Set(['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD', 'SEK', 'DKK', 'NOK']);

/**
 * The daily rate that turns a share's own currency into lira, the same pairs as
 * `pkg/finance/fx.go`. Null for lira itself, undefined when there is no pair.
 */
export function rateSymbolOf(currency: string): string | null | undefined {
  const code = currency.toUpperCase() === 'GBX' ? 'GBP' : currency.toUpperCase();
  if (code === 'TRY' || code === '') return null;
  return PAIRED.has(code) ? `${code}TRY=X` : undefined;
}
