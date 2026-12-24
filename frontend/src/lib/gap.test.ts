import { describe, expect, it } from 'vitest';
import { gapPaths, niceTicks } from './gap';

describe('gapPaths', () => {
  it('gives the whole shape to the line that stays on top', () => {
    const { a, b } = gapPaths(
      [
        [0, 10],
        [10, 10],
      ],
      [
        [0, 10],
        [10, 2],
      ]
    );
    expect(a).toBe('');
    expect(b).toBe('M0.0 10.0L10.0 2.0L10.0 10.0L0.0 10.0Z');
  });

  it('splits exactly where the lines cross', () => {
    const { a, b } = gapPaths(
      [
        [0, 0],
        [10, 10],
      ],
      [
        [0, 10],
        [10, 0],
      ]
    );
    expect(a).toBe('M0.0 10.0L5.0 5.0L0.0 0.0Z');
    expect(b).toBe('M5.0 5.0L10.0 0.0L10.0 10.0Z');
  });

  it('draws nothing for equal or too short series', () => {
    const flat: Array<[number, number]> = [
      [0, 5],
      [10, 5],
    ];
    expect(gapPaths(flat, flat)).toEqual({ a: '', b: '' });
    expect(gapPaths([[0, 1]], [[0, 2]])).toEqual({ a: '', b: '' });
  });
});

describe('niceTicks', () => {
  it('uses round steps inside the range', () => {
    expect(niceTicks(9_000, 98_000)).toEqual([25_000, 50_000, 75_000]);
    expect(niceTicks(0, 100, 4)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(7_600, 14_600)).toEqual([8_000, 10_000, 12_000, 14_000]);
    expect(niceTicks(5, 5)).toEqual([]);
  });
});
