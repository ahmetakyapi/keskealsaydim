import { describe, expect, it } from 'vitest';
import { areaPath, extentOf, linePath, sampleAt, sparkFor, toPoints } from './spark';

const box = { width: 100, height: 20, pad: 0 };

describe('toPoints', () => {
  it('puts the highest value at the top and the lowest at the bottom', () => {
    expect(toPoints([10, 20, 15], box)).toEqual([
      [0, 20],
      [50, 0],
      [100, 10],
    ]);
  });

  it('draws a flat series through the middle instead of dividing by zero', () => {
    expect(toPoints([5, 5], box)).toEqual([
      [0, 10],
      [100, 10],
    ]);
  });

  it('puts two series on one scale when they share an extent', () => {
    const extent = extentOf([10, 20], [10, 40]);
    expect(toPoints([10, 20], box, extent)[1][1]).toBeCloseTo(13.33, 1);
    expect(toPoints([10, 40], box, extent)[1][1]).toBe(0);
  });

  it('has nothing to draw for a single close', () => {
    expect(toPoints([5], box)).toEqual([]);
    expect(linePath([])).toBe('');
    expect(areaPath([], 20)).toBe('');
  });
});

describe('sparkFor', () => {
  it('matches a stock with or without the Borsa İstanbul suffix', () => {
    expect(sparkFor({ THYAO: [1, 2] }, 'THYAO.IS')).toEqual([1, 2]);
    expect(sparkFor({ 'THYAO.IS': [1, 2] }, 'thyao')).toEqual([1, 2]);
    expect(sparkFor({ THYAO: [1, 2] }, 'ASELS')).toBeUndefined();
  });
});

describe('sampleAt', () => {
  it('interpolates between samples and clamps outside the range', () => {
    expect(sampleAt([0, 10, 20], 0.25)).toBe(5);
    expect(sampleAt([0, 10, 20], 1)).toBe(20);
    expect(sampleAt([0, 10, 20], 2)).toBe(20);
    expect(sampleAt([], 0.5)).toBe(0);
  });
});
