import type { Comparison } from '@/types';
import { formatPrice, BASE_CURRENCY } from './format';

/**
 * A compare leg's share price as its own market quotes it. The API returns
 * prices in TRY, and printing them with the instrument's currency showed
 * NVIDIA at "$1.437,96" on a day it closed at $48,79. Scenarios saved before
 * the API sent rates stay in TRY, which is what their numbers are.
 */
export function legPrice(priceTry: number, rate: number | undefined, currency: string): string {
  if (currency === BASE_CURRENCY || !rate || rate <= 0) return formatPrice(priceTry);
  return formatPrice(priceTry / rate, currency);
}

/**
 * "100 adet THYAO yerine ASELS" asks what THYAO's money would have done in
 * ASELS. The API answers with 100 of each, so the other leg is put on the same
 * money here. Returns stay as they are, only sums move.
 */
export function sameMoney<T extends Comparison>(answer: T): T {
  const { symbolA: a, symbolB: b, series, difference } = answer.result;
  if (answer.amountType !== 'QUANTITY' || !(b.startValue > 0)) return answer;
  const times = a.startValue / b.startValue;
  const leg = {
    ...b,
    quantity: b.quantity * times,
    startValue: a.startValue,
    endValue: b.endValue * times,
    profit: b.profit * times,
    bestValue: b.bestValue * times,
    worstValue: b.worstValue * times,
  };
  return {
    ...answer,
    result: {
      ...answer.result,
      symbolB: leg,
      difference: { ...difference, absoluteTL: Math.abs(leg.endValue - a.endValue) },
      series: series.map((point) => ({ ...point, valueB: point.valueB * times })),
    },
  };
}

/** The same answer to the question asked the other way round. Takes the API's own answer. */
export function swapSides<T extends Comparison>(answer: T): T {
  const { symbolA, symbolB, difference, metrics, series } = answer.result;
  const points = -difference.percentagePoints;
  return {
    ...answer,
    symbolA: answer.symbolB,
    symbolAName: answer.symbolBName,
    symbolB: answer.symbolA,
    symbolBName: answer.symbolAName,
    result: {
      symbolA: symbolB,
      symbolB: symbolA,
      difference: {
        ...difference,
        percentagePoints: points,
        winnerSymbol: points > 0 ? 'B' : 'A',
        missedOpportunity: points > 0,
      },
      metrics: {
        ...metrics,
        symbolAVolatility: metrics.symbolBVolatility,
        symbolBVolatility: metrics.symbolAVolatility,
      },
      series: series.map(({ date, valueA, valueB }) => ({ date, valueA: valueB, valueB: valueA })),
    },
  };
}
