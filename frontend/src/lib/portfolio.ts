import { displaySymbol } from '@/lib/symbols';
import type { Investment, PortfolioHistory, PortfolioHistoryPoint } from '@/types';

export type HistoryRange = '1A' | '3A' | '6A' | '1Y' | 'ALL';

const RANGE_MONTHS: Record<Exclude<HistoryRange, 'ALL'>, number> = {
  '1A': 1,
  '3A': 3,
  '6A': 6,
  '1Y': 12,
};

/** `2026-03-31` minus one month is the end of February, not 3 March. */
function monthsBefore(iso: string, months: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1 - months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

export function sliceHistory(
  points: PortfolioHistoryPoint[],
  range: HistoryRange
): PortfolioHistoryPoint[] {
  if (range === 'ALL' || points.length === 0) return points;
  const from = monthsBefore(points[points.length - 1].date, RANGE_MONTHS[range]);
  return points.filter((point) => point.date >= from);
}

/**
 * Ends the line on the total shown above it. The last daily close and the
 * live quote differ by minutes; two different "now" figures read as a bug.
 * Skipped when a holding is missing from the history: the line would jump.
 */
export function withLiveValue(
  history: PortfolioHistory,
  liveValue: number
): PortfolioHistoryPoint[] {
  const { points } = history;
  if (points.length === 0 || history.missing > 0 || liveValue <= 0) return points;
  const last = points[points.length - 1];
  return [...points.slice(0, -1), { ...last, value: liveValue }];
}

export interface AlternativeOutcome {
  symbol: string;
  name: string;
  value: number;
  /** Positive when the alternative would have left more money. */
  gap: number;
}

/** What the same purchases would be worth today in each alternative. */
export function alternativeOutcomes(
  history: PortfolioHistory,
  points: PortfolioHistoryPoint[]
): AlternativeOutcome[] {
  const last = points[points.length - 1];
  if (!last) return [];
  return history.alternatives
    .filter((item) => (last.alt[item.symbol] ?? 0) > 0)
    .map((item) => ({
      ...item,
      value: last.alt[item.symbol],
      gap: last.alt[item.symbol] - last.value,
    }));
}

export interface AllocationSlice {
  symbol: string;
  label: string;
  value: number;
  /** 0–100. */
  share: number;
}

/** Holdings merged by symbol, largest first; the tail becomes "Diğer". */
export function allocationOf(holdings: Investment[], maxSlices = 5): AllocationSlice[] {
  const bySymbol = new Map<string, number>();
  for (const holding of holdings) {
    if (holding.currentValue <= 0) continue;
    bySymbol.set(holding.symbol, (bySymbol.get(holding.symbol) ?? 0) + holding.currentValue);
  }
  const total = [...bySymbol.values()].reduce((sum, value) => sum + value, 0);
  if (total <= 0) return [];

  const sorted = [...bySymbol.entries()].sort((a, b) => b[1] - a[1]);
  const head = sorted.length > maxSlices ? sorted.slice(0, maxSlices - 1) : sorted;
  const rest = sorted.slice(head.length).reduce((sum, [, value]) => sum + value, 0);

  const slices = head.map(([symbol, value]) => ({
    symbol,
    label: displaySymbol(symbol),
    value,
    share: (value / total) * 100,
  }));
  if (rest > 0)
    slices.push({
      symbol: '',
      label: 'Diğer',
      value: rest,
      share: (rest / total) * 100,
    });
  return slices;
}
