import { describe, expect, it } from 'vitest';
import { groupByDay } from './notifications';

const at = (y: number, m: number, d: number, h: number, min = 0) => ({
  createdAt: new Date(y, m - 1, d, h, min).toISOString(),
});

describe('groupByDay', () => {
  const now = new Date(2026, 0, 1, 0, 30);

  it('splits on local midnight, across a year boundary', () => {
    const groups = groupByDay(
      [
        at(2026, 1, 1, 0, 5),
        at(2025, 12, 31, 23, 55),
        at(2025, 12, 31, 0, 0),
        at(2025, 12, 30, 23, 59),
      ],
      now
    );
    expect(groups.map((group) => [group.label, group.items.length])).toEqual([
      ['Bugün', 1],
      ['Dün', 2],
      ['Daha Önce', 1],
    ]);
  });

  it('leaves out empty days', () => {
    expect(groupByDay([at(2026, 1, 1, 0, 10)], now).map((group) => group.label)).toEqual(['Bugün']);
    expect(groupByDay([], now)).toEqual([]);
  });
});
