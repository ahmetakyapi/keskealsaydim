// Goes into lib/alerts.test.ts.
import { describe, expect, it } from 'vitest';
import {
  alarmFact,
  alarmFrame,
  alarmScale,
  directionFor,
  dragStep,
  gapFigure,
  lastDayOf,
  niceTarget,
  ringPrice,
  ringRecord,
} from './alerts';

const day = (date: string, low: number, high: number) => ({
  day: date,
  low,
  high,
  close: (low + high) / 2,
});

describe('a new target', () => {
  it('takes its side from the price', () => {
    expect(directionFor(375, 340.25)).toBe('ABOVE');
    expect(directionFor(10, 140.7)).toBe('BELOW');
    expect(directionFor(140.75, 140.7)).toBeNull();
  });

  it('is a round number at every size of price', () => {
    const near = (price: number, percent: number) => niceTarget(price, percent);
    expect([near(340.25, 10), near(340.25, -10), near(48_640, 10), near(7.36, 10)]).toEqual([
      375, 305, 53_500, 8.1,
    ]);
    expect([340, 48_640, 7.36, 0.4567].map(dragStep)).toEqual([1, 100, 0.01, 0.001]);
  });
});

describe('alarmFact', () => {
  const YEAR = [
    day('2026-08-03', 340, 355.5),
    day('2026-11-04', 139, 143.2),
    day('2026-12-15', 118.25, 126),
    day('2026-12-24', 100, 500),
  ];
  const today = '2026-12-24';

  it('tells about a price that was touched while nobody looked', () => {
    expect(alarmFact(YEAR, 120, 'BELOW', '2026-11-13', today)).toEqual({
      kind: 'missed',
      day: '2026-12-15',
      price: 118.25,
    });
  });

  it('does not call the day the alarm was set a miss', () => {
    expect(alarmFact(YEAR, 120, 'BELOW', '2026-12-15', today)?.kind).toBe('last');
  });

  it('names the last time, or the nearest it ever got', () => {
    expect(alarmFact(YEAR, 142.5, 'ABOVE', '2026-12-12', today)).toMatchObject({
      kind: 'last',
      day: '2026-11-04',
    });
    expect(alarmFact(YEAR, 375, 'ABOVE', '2026-11-28', today)).toMatchObject({
      kind: 'never',
      price: 355.5,
    });
    expect(alarmFact([], 375, 'ABOVE', '2026-11-28', today)).toBeNull();
  });
});

describe('drawing an alarm', () => {
  it('breaks the scale only for a target the year is nowhere near', () => {
    expect(alarmScale([110, 175, 140.7], 10).broken).toBe(true);
    // The year peaked at 424,25: a cut would draw 420 above that peak.
    expect(alarmScale([150, 424.25, 348.25], 420)).toMatchObject({ broken: false, height: 112 });
    expect(alarmScale([285, 355, 340.25], 400)).toMatchObject({ broken: false, perLog: 130 });
  });

  it('reads a price back from a height, with room beyond the target', () => {
    const frame = alarmFrame({
      width: 528,
      height: 250,
      prices: [258, 355],
      fit: 375,
      room: 0.12,
    });
    expect(frame.priceAt(frame.y(340))).toBeCloseTo(340, 6);
    expect(frame.priceAt(26)).toBeGreaterThan(375);
  });

  it('keeps the figure clear of the shelf when the two are close', () => {
    expect(gapFigure(200, 170, 40)).toEqual({ bracket: false, top: 188 });
    expect(gapFigure(100, 300, 40).bracket).toBe(true);
  });
});

describe('after it rang', () => {
  it('sees through a bonus issue', () => {
    const days = [day('2026-06-17', 98, 102)];
    expect(ringPrice(days, '2026-06-17', 101.5)).toEqual({ price: 101.5, split: false });
    expect(ringPrice(days, '2026-06-17', 400)).toEqual({ price: 100, split: true });
    expect(ringPrice([], '2026-06-17', 400)).toEqual({ price: 400, split: false });
  });

  it('counts what is printed as a plus, not what rounds to zero', () => {
    expect(ringRecord([0.3, 18.2, 28.2, -9.2, -16.5])).toEqual({ priced: 5, up: 3 });
    expect(ringRecord([0.04, null, -1])).toEqual({ priced: 2, up: 0 });
  });

  it('names the last living day of an alarm', () => {
    expect(lastDayOf('2027-01-01T00:00:00Z')).toBe('2026-12-31');
  });
});
