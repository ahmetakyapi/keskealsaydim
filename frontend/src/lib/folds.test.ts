import { describe, expect, it } from 'vitest';
import { foldsOf } from './folds';
import { COLUMNS, flatRidge, type Ridge } from './ridge';

/** Straight lines between the given heights, spread over all columns. */
function ridgeThrough(...stops: number[]): Ridge {
  return Float32Array.from({ length: COLUMNS }, (_, i) => {
    const at = (i / (COLUMNS - 1)) * (stops.length - 1);
    const low = Math.min(stops.length - 2, Math.floor(at));
    return stops[low] + (stops[low + 1] - stops[low]) * (at - low);
  });
}

describe('foldsOf', () => {
  it('stands every peak on the saddle where it meets a higher one', () => {
    const [summit, second] = foldsOf(ridgeThrough(0, 1, 0.4, 0.7, 0), 0.01);
    expect(summit.rise).toBeCloseTo(1, 1);
    expect(summit.floor).toBe(0);
    expect(second.floor).toBeCloseTo(0.4, 1);
    expect(second.rise).toBeCloseTo(0.3, 1);
    expect(second.at).toBeGreaterThan(summit.at);
  });

  it('leaves wiggles below the threshold to the line', () => {
    const ridge = ridgeThrough(0, 0.5, 0.49, 0.5, 1);
    expect(foldsOf(ridge, 0.05)).toHaveLength(1);
    expect(foldsOf(ridge, 0.005).length).toBeGreaterThan(1);
  });

  it('keeps both ends of a fold inside the ridge, on the crest of its saddle', () => {
    const ridge = ridgeThrough(0.2, 0.9, 0.3, 0.6, 0.1, 0.5);
    for (const fold of foldsOf(ridge, 0.01)) {
      expect(fold.from).toBeGreaterThanOrEqual(0);
      expect(fold.to).toBeLessThanOrEqual(COLUMNS - 1);
      expect(fold.from).toBeLessThanOrEqual(fold.at);
      expect(fold.to).toBeGreaterThanOrEqual(fold.at);
    }
  });

  it('answers for a plain: one summit and nothing to fold', () => {
    const folds = foldsOf(flatRidge(0.3), 0.01);
    expect(folds).toHaveLength(1);
    expect(folds[0].rise).toBeCloseTo(0.3);
  });
});
