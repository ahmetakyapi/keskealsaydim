import type { StockHistory } from '@/types';
import { daysBetween, toLira, withLive, type DayPrice } from './level';

/** Closes with splits and dividends worked in, the way the share's own page draws them. */
export function closesOf(history: StockHistory): DayPrice[] {
  return history.data
    .map(({ date, close, adjustedClose }) => ({
      day: date.slice(0, 10),
      price: adjustedClose > 0 ? adjustedClose : close,
    }))
    .filter(({ price }) => price > 0);
}

/**
 * A watched share's line: the closes the ruler covers, then today's live price.
 * In lira when `rates` is given; pass null for a share that already trades in it.
 */
export function watchLine(
  history: StockHistory,
  live: number | null,
  rates: DayPrice[] | null,
  today: string,
  span: number
): DayPrice[] {
  const own = withLive(closesOf(history), live, today).filter(
    ({ day }) => daysBetween(day, today) <= span
  );
  return rates ? toLira(own, rates) : own;
}
