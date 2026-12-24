import { describe, expect, it } from 'vitest';
import { heatOf } from './heat';

describe('heatOf', () => {
  it('keeps the direction of the move', () => {
    expect(heatOf(1.2).direction).toBe('up');
    expect(heatOf(-1.2).direction).toBe('down');
  });

  it('treats a move that prints as zero as flat', () => {
    expect(heatOf(0.004)).toEqual({ direction: 'flat', strength: 0 });
  });

  it('grows with the size of the move and then stops', () => {
    expect(heatOf(-3).strength).toBeGreaterThan(heatOf(-1).strength);
    expect(heatOf(9.9).strength).toBe(heatOf(4).strength);
  });
});
