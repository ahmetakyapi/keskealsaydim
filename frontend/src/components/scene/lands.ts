import { chartRidge, farRidge, heightScale, type Plot } from '@/lib/ridge';
import type { SceneLand } from './RidgeScene';

/** Another real history, painted behind as a far mountain. */
export interface FarSeries {
  id: string;
  values: number[];
}

/** Farthest first: paler, higher and calmer. Every other one is mirrored. */
export function farLands(far: FarSeries[], plot: Plot): SceneLand[] {
  const relief = plot.top - plot.floor;
  return far.slice(0, 5).map((item, index, list) => {
    const depth = 1 - index / Math.max(1, list.length);
    return {
      id: `far-${index}`,
      heights: farRidge(
        index % 2 ? [...item.values].reverse() : item.values,
        plot.floor + 0.02 + depth * relief * 0.28,
        relief * (0.4 + 0.18 * depth)
      ),
      near: index / Math.max(1, list.length - 1),
      source: item.values,
    };
  });
}

/**
 * The land of a chart. Yours always stands in front: gold shows exactly where
 * the other one did better.
 */
export function dataLands(
  a: number[],
  b: number[] | null | undefined,
  plot: Plot,
  heightOf = heightScale(b ? [a, b] : [a], plot)
): SceneLand[] {
  const own = (id: 'a' | 'b', values: number[]): SceneLand => ({
    id,
    heights: chartRidge(values, heightOf, plot.today),
    near: 1,
    tone: id,
    ends: true,
    source: values,
  });
  return b ? [own('b', b), own('a', a)] : [own('a', a)];
}
