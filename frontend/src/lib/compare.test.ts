import { describe, expect, it } from 'vitest';
import type { Comparison, SymbolCompareResult } from '@/types';
import { legPrice, sameMoney, swapSides } from './compare';

describe('legPrice', () => {
  it('turns the lira price back into the market’s own quote', () => {
    expect(legPrice(1437.96, 29.47, 'USD')).toBe('$48,79');
  });

  it('never puts a dollar sign on a lira price when the rate is unknown', () => {
    expect(legPrice(1437.96, undefined, 'USD')).toBe('₺1.437,96');
    expect(legPrice(1437.96, 0, 'USD')).toBe('₺1.437,96');
  });

  it('leaves Borsa İstanbul prices alone', () => {
    expect(legPrice(339.5, 1, 'TRY')).toBe('₺339,50');
  });
});

/** 100 of a ₺300 share against 100 of a ₺10 one. */
const leg = (startValue: number, endValue: number): SymbolCompareResult => ({
  startPrice: startValue / 100,
  endPrice: endValue / 100,
  quantity: 100,
  startValue,
  endValue,
  profit: endValue - startValue,
  profitPercent: (endValue / startValue - 1) * 100,
  changePercent: (endValue / startValue - 1) * 100,
  bestValue: endValue,
  worstValue: startValue,
  maxDrawdown: 0,
  currency: 'TRY',
});
const answer = {
  symbolA: 'THYAO',
  symbolAName: 'Türk Hava Yolları',
  symbolB: 'ASELS',
  symbolBName: 'Aselsan',
  startDate: '2025-12-24',
  amount: 100,
  amountType: 'QUANTITY',
  result: {
    symbolA: leg(30_000, 33_000),
    symbolB: leg(1_000, 1_500),
    difference: {
      absoluteTL: 31_500,
      percentagePoints: 40,
      winnerSymbol: 'B',
      missedOpportunity: true,
    },
    metrics: { symbolAVolatility: 1, symbolBVolatility: 2, correlation: 0.5, tradingDays: 2 },
    series: [
      { date: '2025-12-24', valueA: 30_000, valueB: 1_000 },
      { date: '2026-12-24', valueA: 33_000, valueB: 1_500 },
    ],
  },
} as unknown as Comparison;

describe('sameMoney', () => {
  it('asks what the money of 100 shares would have done in the other one', () => {
    const { symbolB, difference, series } = sameMoney(answer).result;
    expect(symbolB.endValue).toBe(45_000);
    expect(symbolB.quantity).toBe(3_000);
    expect(symbolB.profitPercent).toBe(50);
    expect(difference.absoluteTL).toBe(12_000);
    expect(series[1].valueB).toBe(45_000);
  });

  it('leaves equal money and a leg without a start alone', () => {
    const money = { ...answer, amountType: 'MONEY' as const };
    expect(sameMoney(money)).toBe(money);
    const empty = { ...answer, result: { ...answer.result, symbolB: leg(0, 0) } };
    expect(sameMoney(empty)).toBe(empty);
  });
});

describe('swapSides', () => {
  it('asks the same thing the other way round, and back again', () => {
    const other = swapSides(answer);
    expect([other.symbolA, other.symbolB]).toEqual(['ASELS', 'THYAO']);
    expect(other.result.difference.winnerSymbol).toBe('A');
    expect(other.result.difference.missedOpportunity).toBe(false);
    expect(other.result.series[1]).toEqual({ date: '2026-12-24', valueA: 1_500, valueB: 33_000 });
    expect(swapSides(other)).toEqual(answer);
  });
});
