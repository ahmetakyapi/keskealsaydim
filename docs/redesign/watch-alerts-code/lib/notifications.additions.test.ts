// Takes the place of the groupByDay suite in lib/notifications.test.ts.
import { describe, expect, it } from 'vitest';
import { groupRings } from './notifications';

const ring = (id: string, y: number, m: number, d: number, h = 12) => ({
  id,
  createdAt: new Date(y, m - 1, d, h).toISOString(),
});
const labels = (...args: Parameters<typeof groupRings<ReturnType<typeof ring>>>) =>
  groupRings(...args).map((group) => [group.label, group.items.map((item) => item.id).join('')]);

describe('groupRings', () => {
  it('goes from new through this week to months, on local midnights', () => {
    const now = new Date(2026, 11, 24, 15);
    const items = [
      ring('a', 2026, 12, 24, 11),
      ring('b', 2026, 12, 23, 23),
      ring('c', 2026, 12, 21),
      ring('d', 2026, 12, 20),
      ring('e', 2026, 10, 22),
      ring('f', 2025, 12, 3),
    ];
    expect(labels(items, now, new Set(['b']))).toEqual([
      ['Yeni', 'b'],
      ['Bugün', 'a'],
      ['Bu Hafta', 'c'],
      ['Aralık', 'd'],
      ['Ekim', 'e'],
      ['Aralık 2025', 'f'],
    ]);
  });

  it('starts the week on Monday', () => {
    const monday = new Date(2026, 11, 21, 9);
    const items = [ring('s', 2026, 12, 20), ring('w', 2026, 12, 19)];
    expect(labels(items, monday, new Set())).toEqual([
      ['Dün', 's'],
      ['Aralık', 'w'],
    ]);
  });
});
