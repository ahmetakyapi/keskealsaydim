import { describe, expect, it } from 'vitest';
import { leadSteps, sideOf, moneyBetween, pickDays, ratioOf, rightOf100, toneOf } from './windows';

describe('ratioOf', () => {
  it('grows exactly while the second share does better', () => {
    const ratio = ratioOf([100, 110, 121], [100, 120, 121]);
    expect(ratio[1]).toBeGreaterThan(ratio[0]);
    expect(ratio[2]).toBeLessThan(ratio[1]);
  });

  it('does not divide by a day without a value', () => {
    expect(ratioOf([0, 100], [50, 100])).toEqual([0, 1]);
  });
});

describe('pickDays', () => {
  it('keeps every day of a short period', () => {
    expect(pickDays(4, 60)).toEqual([0, 1, 2, 3]);
  });

  it('always keeps the first and the last day of a long one', () => {
    const days = pickDays(995, 48);
    expect(days).toHaveLength(48);
    expect(days[0]).toBe(0);
    expect(days[47]).toBe(994);
    expect(new Set(days).size).toBe(48);
  });
});

describe('rightOf100', () => {
  it('is 100 when the second share pulls away every day and 0 when it only falls behind', () => {
    expect(rightOf100([1, 1.1, 1.2, 1.3])).toBe(100);
    expect(rightOf100([1.3, 1.2, 1.1, 1])).toBe(0);
  });

  it('counts pairs of days, not days', () => {
    // 1→3, 1→2 won; 3→2 lost.
    expect(rightOf100([1, 3, 2])).toBe(67);
  });

  it('gives equal money to neither side', () => {
    expect(rightOf100([1, 1, 1])).toBe(50);
    expect(rightOf100([1])).toBe(50);
  });
});

describe('toneOf', () => {
  const ratio = [1, 1.05, 1.3, 2, 0.5];

  it('is positive where the second share won and negative where it lost', () => {
    expect(toneOf(ratio, 0, 3, [0.1, 0.5])).toBe(3);
    expect(toneOf(ratio, 3, 4, [0.1, 0.5])).toBe(-3);
    expect(toneOf(ratio, 0, 2, [0.1, 0.5])).toBe(2);
    expect(toneOf(ratio, 0, 1, [0.1, 0.5])).toBe(1);
  });

  it('measures a lead the same way from either side', () => {
    expect(toneOf([1, 1.3], 0, 1, [0.1, 0.5])).toBe(2);
    expect(toneOf([1.3, 1], 0, 1, [0.1, 0.5])).toBe(-2);
  });
});

describe('leadSteps', () => {
  it('stays at %10 and %50 for a calm pair, whatever one extreme month does', () => {
    const calm = Array.from({ length: 30 }, (_, i) => 1 + (i % 3) * 0.02);
    expect(leadSteps(calm)).toEqual([0.1, 0.5]);
    expect(leadSteps([...calm, 9])).toEqual([0.1, 0.5]);
  });

  it('moves out with a pair that ran far apart', () => {
    const [second, third] = leadSteps(Array.from({ length: 30 }, (_, i) => 1.2 ** i));
    expect(third).toBeGreaterThan(0.5);
    expect(second).toBeLessThan(third);
  });
});

describe('sideOf', () => {
  it('tells the period from the side that won it', () => {
    expect(sideOf(30, 'b')).toBe(30);
    expect(sideOf(30, 'a')).toBe(70);
  });
});

describe('moneyBetween', () => {
  it('starts every window with the same money', () => {
    expect(moneyBetween([100, 200, 300], 1, 2, 10_000)).toBe(15_000);
    expect(moneyBetween([100, 200, 300], 1, 1, 10_000)).toBe(10_000);
  });
});
