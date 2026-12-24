import { useMemo } from 'react';
import { useShowcase } from '@/hooks/useQueries';
import { farRidge } from '@/lib/ridge';
import type { ShowcaseAsset } from '@/types';
import { dataLands, type FarSeries } from './lands';
import type { SceneLand } from './RidgeScene';

/** A currency climbs in a straight line; it makes a slope, not a mountain. */
const mountains = (assets: ShowcaseAsset[], skip: string[] = []) =>
  assets.filter(({ symbol }) => !symbol.endsWith('=X') && !skip.includes(symbol)).slice(0, 3);

/** The far mountains: five years of the race's instruments, all real. */
export function useFarSeries(...skip: string[]): FarSeries[] {
  const { data } = useShowcase();
  const taken = skip.join();
  return useMemo(
    () =>
      mountains(data?.race.assets ?? [], taken.split(',')).map(({ symbol, values }) => ({
        id: symbol,
        values,
      })),
    [data, taken]
  );
}

/**
 * A whole landscape for places that show no figures: one real "what if" in
 * front, gold behind ink, and the race's histories as mountains around it.
 * Every other one is mirrored, so they close a valley instead of all climbing
 * to the right.
 */
export function useWishLands({ index = 0, top = 0.42, floor = 0.12 } = {}): SceneLand[] {
  const { data } = useShowcase();
  return useMemo(() => {
    const pair = data?.pairs[index];
    if (!data || !pair) return [];
    const relief = top - floor;
    const behind = mountains(data.race.assets).map<SceneLand>((asset, i, list) => {
      const near = i / Math.max(1, list.length - 1);
      return {
        id: asset.symbol,
        heights: farRidge(
          i % 2 ? asset.values : [...asset.values].reverse(),
          floor + relief * (0.5 - near * 0.4),
          relief * (0.62 - near * 0.12)
        ),
        near,
      };
    });
    return [...behind, ...dataLands(pair.valuesA, pair.valuesB, { today: 1, top, floor })];
  }, [data, floor, index, top]);
}
