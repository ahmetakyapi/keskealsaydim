import { describe, expect, it } from 'vitest';
import { monthOutline, monthScale } from './month-scale';

const BOX = { width: 56, height: 30, foot: 5, head: 1 };

describe('monthScale', () => {
  it('spans at least 8 %, so a quiet month looks quiet', () => {
    const scale = monthScale([[100, 101, 100]]);
    expect(scale.max - scale.min).toBeCloseTo(0.08);
    expect((scale.max + scale.min) / 2).toBeCloseTo(1.005);
  });

  it('covers the widest month whatever the prices are', () => {
    const scale = monthScale([
      [100, 120],
      [2, 1.8],
    ]);
    expect(scale.min).toBeCloseTo(0.9);
    expect(scale.max).toBeCloseTo(1.2);
  });

  it('skips missing, single and zero months', () => {
    expect(monthScale([undefined, null, [], [5], [0, 3]])).toEqual(monthScale([]));
  });
});

describe('monthOutline', () => {
  it('has nothing to draw without a month', () => {
    const scale = monthScale([]);
    expect(monthOutline(undefined, scale, BOX)).toEqual([]);
    expect(monthOutline([7], scale, BOX)).toEqual([]);
  });

  it('stays inside the box, from edge to edge', () => {
    const month = [100, 140, 60];
    const points = monthOutline(month, monthScale([month]), BOX);
    expect(points[0][0]).toBe(0);
    expect(points.at(-1)).toEqual([56, 25]);
    expect(points[1][1]).toBe(1);
  });

  it('keeps the ends and the peak while it calms a noisy month', () => {
    const month = Array.from({ length: 23 }, (_, day) => 100 + (day % 2) * 0.4 + (day === 9 ? 12 : 0));
    const points = monthOutline(month, monthScale([month]), BOX);
    expect(points).toHaveLength(11);
    expect(points[0][0]).toBe(0);
    expect(points.at(-1)?.[0]).toBe(56);
    expect(Math.min(...points.map(([, y]) => y))).toBe(1);
  });
});
