import { useMemo } from 'react';
import { useShowcase } from '@/hooks/useQueries';
import { farRidge } from '@/lib/ridge';
import type { FarSeries } from './RidgeChart';
import type { SceneLand } from './RidgeScene';

/** The far mountains: five years of the race's instruments, all real. */
export function useFarSeries(): { far: FarSeries[]; names: string[] } {
  const { data } = useShowcase();
  return useMemo(() => {
    const assets = (data?.race.assets ?? []).slice(0, 4);
    return {
      far: assets.map((asset) => ({ id: asset.symbol, values: asset.values })),
      names: assets.map((asset) => asset.name),
    };
  }, [data]);
}

/**
 * The same histories as a whole landscape, for places that show no figures.
 * Every other one is mirrored, so the ridges close a valley instead of all
 * climbing to the right.
 */
export function useFarLands(height = 0.4): SceneLand[] {
  const { data } = useShowcase();
  return useMemo(() => {
    const assets = data?.race.assets ?? [];
    return assets.map((asset, index) => {
      const near = index / Math.max(1, assets.length - 1);
      const values = index % 2 ? asset.values : [...asset.values].reverse();
      return {
        id: asset.symbol,
        heights: farRidge(values, height * (0.72 - near * 0.42), height * (0.42 + near * 0.12)),
        near: 0.08 + near * 0.9,
      };
    });
  }, [data, height]);
}
