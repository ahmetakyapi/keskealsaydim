import { describe, expect, it } from 'vitest';
import {
  dayBefore,
  daysAtShare,
  daysBetween,
  equalSplit,
  lanePaths,
  lanePoints,
  laneScale,
  laneY,
  moveSince,
  rateSymbolOf,
  startOn,
  timeShare,
  toLira,
  withLive,
} from './level';

const CLOSES = [
  { day: '2026-10-20', price: 10 },
  { day: '2026-10-23', price: 11 },
  { day: '2026-10-26', price: 12 },
];

describe('days', () => {
  it('counts calendar days across a clock change and a leap day', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2025-12-24', '2026-12-24')).toBe(365);
    expect(dayBefore('2026-01-01', 1)).toBe('2025-12-31');
    expect(dayBefore('2028-03-01', 1)).toBe('2028-02-29');
  });
});

describe('timeShare', () => {
  it('gives the last month more room than the first', () => {
    expect(timeShare(365, 365)).toBe(0);
    expect(timeShare(0, 365)).toBe(1);
    expect(timeShare(182, 365)).toBeCloseTo(0.294, 3);
    expect(timeShare(30, 365)).toBeCloseTo(0.713, 3);
  });

  it('comes back to the same day, and stays on the ruler outside it', () => {
    for (const days of [0, 1, 3, 7, 30, 63, 182, 365])
      expect(daysAtShare(timeShare(days, 365), 365)).toBe(days);
    expect(daysAtShare(-0.2, 365)).toBe(365);
    expect(daysAtShare(1.4, 365)).toBe(0);
  });
});

describe('moveSince', () => {
  it('starts at the first close after a weekend', () => {
    expect(startOn(CLOSES, '2026-10-24')).toBe(2);
    const move = moveSince(CLOSES, '2026-10-21');
    expect(move.kind).toBe('moved');
    if (move.kind === 'moved') expect(move.change).toBeCloseTo(9.09, 2);
  });

  it('is negative when the price fell', () => {
    const move = moveSince([...CLOSES, { day: '2026-10-27', price: 9 }], '2026-10-20');
    if (move.kind === 'moved') expect(move.change).toBeCloseTo(-10, 6);
  });

  it('says why there is no figure', () => {
    expect(moveSince(CLOSES, '2026-10-26').kind).toBe('new');
    expect(moveSince(CLOSES, '2026-11-02').kind).toBe('new');
    expect(moveSince(CLOSES, '2026-10-09').kind).toBe('absent');
    expect(moveSince(CLOSES, '2026-10-10').kind).toBe('moved');
  });
});

describe('lira', () => {
  it('uses the rate of each day and keeps the last one over a holiday', () => {
    const prices = ['2026-01-01', '2026-01-05', '2026-01-07'].map((day) => ({ day, price: 2 }));
    const rates = [
      { day: '2026-01-02', price: 40 },
      { day: '2026-01-06', price: 41 },
    ];
    expect(toLira(prices, rates).map((point) => point.price)).toEqual([80, 80, 82]);
    expect(toLira(prices, [])).toEqual([]);
  });

  it('knows which rate a currency needs', () => {
    expect(rateSymbolOf('TRY')).toBeNull();
    expect(rateSymbolOf('usd')).toBe('USDTRY=X');
    expect(rateSymbolOf('GBX')).toBe('GBPTRY=X');
    expect(rateSymbolOf('ZAR')).toBeUndefined();
  });

  it('puts the live price on today, once', () => {
    expect(withLive(CLOSES, 13, '2026-10-26')).toHaveLength(3);
    expect(withLive(CLOSES, 13, '2026-10-27')).toHaveLength(4);
    expect(withLive(CLOSES, null, '2026-10-27')).toHaveLength(3);
  });
});

describe('laneScale', () => {
  const lane = (first: number, last: number) => {
    const series = [
      { day: '2026-01-01', price: first },
      { day: '2026-12-24', price: last },
    ];
    const scale = laneScale([first, last], 130, 44, 150);
    const points = lanePoints(series, { today: '2026-12-24', span: 365, width: 600, scale });
    return { scale, points, series, rise: points[0].y - points[1].y };
  };

  it('draws the same rise at the same height, whatever the price', () => {
    expect(lane(10, 13).rise).toBeCloseTo(lane(1000, 1300).rise, 6);
    expect(lane(10, 13).rise).toBeCloseTo(130 * Math.log(1.3), 6);
  });

  it('says so when a share needs a scale of its own', () => {
    expect(lane(100, 400).scale).toMatchObject({ height: 150, own: true });
    expect(lane(100, 131.7).scale.own).toBe(false);
    expect(lane(5, 5).scale).toMatchObject({ height: 44, own: false });
  });

  it('puts today at the right edge and a price where its close is', () => {
    const { points, scale, series } = lane(10, 13);
    expect(points[1].x).toBe(600);
    expect(laneY(series, scale)(13)).toBeCloseTo(points[1].y, 6);
    expect(lanePaths(points, 60).floor.endsWith('60Z')).toBe(true);
  });
});

describe('equalSplit', () => {
  it('splits the money equally', () => {
    expect(equalSplit([1.317, 1.189, 1.137, 0.986, 0.914])).toBeCloseTo(11_086, 0);
    expect(equalSplit([])).toBeNull();
  });
});
