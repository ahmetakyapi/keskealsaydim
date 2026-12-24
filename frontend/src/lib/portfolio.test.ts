import { describe, expect, it } from 'vitest';
import { allocationOf, alternativeOutcomes, sliceHistory, withLiveValue } from './portfolio';
import type { Investment, PortfolioHistory } from '@/types';

const point = (date: string, value: number, gold = value) => ({
  date,
  value,
  alt: { 'GC=F': gold },
});

const history = (over: Partial<PortfolioHistory> = {}): PortfolioHistory => ({
  points: [point('2026-02-27', 100), point('2026-02-28', 110), point('2026-03-31', 120, 150)],
  alternatives: [{ symbol: 'GC=F', name: 'Altın' }],
  missing: 0,
  ...over,
});

describe('sliceHistory', () => {
  it('steps back whole months without spilling into the next one', () => {
    expect(sliceHistory(history().points, '1A').map((item) => item.date)).toEqual([
      '2026-02-28',
      '2026-03-31',
    ]);
  });

  it('keeps everything for the full range', () => {
    expect(sliceHistory(history().points, 'ALL')).toHaveLength(3);
    expect(sliceHistory([], '1Y')).toEqual([]);
  });
});

describe('withLiveValue', () => {
  it('ends the line on the live total', () => {
    expect(withLiveValue(history(), 125).at(-1)?.value).toBe(125);
  });

  it('leaves the line alone when a holding is missing from it', () => {
    expect(withLiveValue(history({ missing: 1 }), 500).at(-1)?.value).toBe(120);
  });
});

describe('alternativeOutcomes', () => {
  it('signs the gap from the alternative’s side', () => {
    const data = history();
    expect(alternativeOutcomes(data, withLiveValue(data, 200))[0].gap).toBe(-50);
    expect(alternativeOutcomes(data, data.points)[0].gap).toBe(30);
  });
});

describe('allocationOf', () => {
  const holding = (symbol: string, currentValue: number) =>
    ({ symbol, currentValue }) as Investment;

  it('merges lots of the same stock and folds the tail', () => {
    const slices = allocationOf(
      [holding('A', 10), holding('B', 40), holding('A', 20), holding('C', 20), holding('D', 10)],
      3
    );
    expect(slices.map((slice) => [slice.label, slice.share])).toEqual([
      ['B', 40],
      ['A', 30],
      ['Diğer', 30],
    ]);
  });

  it('is empty when nothing has a value', () => {
    expect(allocationOf([holding('A', 0)])).toEqual([]);
  });
});
