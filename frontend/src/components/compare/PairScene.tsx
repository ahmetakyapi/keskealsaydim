import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { RidgeScene, type SceneLand } from '@/components/scene/RidgeScene';
import { chartRidge, heightScale, ridgeLine } from '@/lib/ridge';
import { cn, formatWholeLira } from '@/lib/utils';
import type { ShowcasePair } from '@/types';

const PLOT = { today: 1, top: 0.7, floor: 0.24 };

/** Where the sun stands in each picture: the hours of one day. */
export const SUNS: Array<[number, number]> = [
  [0.2, 0.74],
  [0.62, 0.8],
  [0.42, 0.84],
  [0.24, 0.66],
];

/** One well-known "what if" as a small landscape, with its answer under it. */
export function PairScene({
  pair,
  amount,
  sun,
  hint,
  onPick,
  className,
}: {
  pair: ShowcasePair;
  amount: number;
  sun: [number, number];
  /** What a click does, for screen readers. */
  hint: string;
  onPick: () => void;
  className?: string;
}) {
  const { valuesA, valuesB } = pair;
  const gap = valuesB[valuesB.length - 1] - valuesA[valuesA.length - 1];

  const lands = useMemo<SceneLand[]>(() => {
    const heightOf = heightScale([valuesA, valuesB], PLOT);
    const land = (id: 'a' | 'b', values: number[], near: number): SceneLand => ({
      id,
      heights: chartRidge(values, heightOf, 1),
      near,
      tint: id,
    });
    return gap >= 0
      ? [land('b', valuesB, 0.6), land('a', valuesA, 1)]
      : [land('a', valuesA, 0.6), land('b', valuesB, 1)];
  }, [gap, valuesA, valuesB]);

  return (
    <button
      type="button"
      onClick={onPick}
      className={cn('group block w-full text-left', className)}
    >
      <span className="scene relative isolate block aspect-[16/10] overflow-hidden rounded-[2rem]">
        <span className="absolute inset-0 transition-transform duration-1000 ease-brand group-hover:scale-[1.035]">
          <RidgeScene framed lands={lands} sun={sun} />
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
          >
            {lands.map((land) => (
              <path
                key={land.id}
                d={ridgeLine(land.heights, 1)}
                fill="none"
                className={land.id === 'a' ? 'stroke-line-a' : 'stroke-line-b'}
                strokeWidth="2"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </span>
        <span
          aria-hidden="true"
          className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-background/80 transition-colors duration-300 group-hover:bg-foreground group-hover:text-background"
        >
          <ArrowRight className="h-4 w-4" />
        </span>
      </span>
      <span className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1">
        <span className="display-sm text-xl sm:text-2xl">
          {pair.nameA} yerine {pair.nameB}
        </span>
        <span className="text-muted-foreground">
          <span className="font-semibold text-foreground" data-numeric="">
            {formatWholeLira(Math.abs(gap))}
          </span>{' '}
          {gap >= 0 ? 'daha fazla' : 'daha az'}
        </span>
      </span>
      <span className="mt-1 block px-1 text-sm text-muted-foreground">
        {pair.years} yıl önce {formatWholeLira(amount)}
      </span>
      <span className="sr-only">{hint}</span>
    </button>
  );
}
