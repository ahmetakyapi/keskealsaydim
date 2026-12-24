import { describe, expect, it } from 'vitest';
import type { HistoryPoint, StockHistory } from '@/types';
import { moveSince } from './level';
import { closesOf, watchLine } from './watch';

const bar = (date: string, close: number, adjustedClose = close): HistoryPoint => ({
  date,
  open: close,
  high: close,
  low: close,
  close,
  volume: 1,
  adjustedClose,
});
const history = (...data: HistoryPoint[]): StockHistory => ({
  symbol: 'NVDA',
  interval: '1d',
  currency: 'USD',
  data,
});

describe('watchLine', () => {
  it('prefers the adjusted close and falls back when there is none', () => {
    const closes = closesOf(
      history(bar('2025-12-24T00:00:00Z', 100, 50), bar('2026-12-24', 61, 0))
    );
    expect(closes).toEqual([
      { day: '2025-12-24', price: 50 },
      { day: '2026-12-24', price: 61 },
    ]);
  });

  it('keeps to the ruler and ends in the live price', () => {
    const year = history(bar('2025-12-20', 90), bar('2025-12-24', 50), bar('2026-12-24', 61));
    expect(watchLine(year, 62, null, '2026-12-24', 365).map((point) => point.price)).toEqual([
      50, 62,
    ]);
  });

  it('shows a flat dollar price as a gain when the lira has fallen', () => {
    const flat = history(bar('2025-12-24', 100), bar('2026-12-23', 100));
    const rates = [
      { day: '2025-12-24', price: 35 },
      { day: '2026-12-23', price: 42 },
    ];
    const move = moveSince(watchLine(flat, 100, rates, '2026-12-24', 365), '2025-12-24');
    expect(move.kind).toBe('moved');
    if (move.kind === 'moved') expect(move.change).toBeCloseTo(20, 6);
  });
});
