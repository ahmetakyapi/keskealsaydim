// Goes into lib/wish.test.ts.
import { describe, expect, it } from 'vitest';
import { moodOf, sameResult } from './wish';

describe('moodOf', () => {
  it('turns at one per cent and does not flicker inside it', () => {
    expect(moodOf(10_000, 11_083, 'glad')).toBe('wish');
    expect(moodOf(10_000, 9_554, 'wish')).toBe('glad');
    expect(moodOf(10_000, 9_950, 'wish')).toBe('wish');
    expect(moodOf(10_000, 10_050, 'glad')).toBe('glad');
    expect(sameResult(10_000, 10_050)).toBe(true);
    expect(sameResult(10_000, 11_083)).toBe(false);
  });
});
