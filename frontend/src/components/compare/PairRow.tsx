import { ArrowRight } from 'lucide-react';
import { DuelLine } from '@/components/ui/sparkline';
import { formatWholeLira } from '@/lib/utils';
import type { ShowcasePair } from '@/types';

/** One well-known pair as a row: the question, its shape, its answer. */
export function PairRow({
  pair,
  amount,
  onPick,
  hint,
}: {
  pair: ShowcasePair;
  amount: number;
  onPick: () => void;
  /** What a click does, for screen readers. */
  hint: string;
}) {
  const gap = pair.valuesB[pair.valuesB.length - 1] - pair.valuesA[pair.valuesA.length - 1];

  return (
    <button
      type="button"
      onClick={onPick}
      className="group transition-colors hover:bg-accent/60 grid w-full grid-cols-[minmax(0,1fr)_7rem] items-center gap-x-5 gap-y-3 border-t border-border px-4 py-5 text-left text-foreground sm:grid-cols-[minmax(0,1.3fr)_minmax(8rem,1fr)_auto] sm:gap-x-10 sm:px-4 sm:py-5"
    >
      <span className="min-w-0">
        <span className="display-sm block text-lg leading-tight sm:text-xl">
          {pair.nameA} yerine {pair.nameB}
        </span>
        <span className="mt-1.5 block text-sm text-muted-foreground">
          {pair.years} yıl önce {formatWholeLira(amount)}
        </span>
      </span>

      <DuelLine valuesA={pair.valuesA} valuesB={pair.valuesB} className="h-12 sm:h-14" />

      <span className="flex items-center gap-5 max-sm:col-span-2 max-sm:justify-between sm:w-52 sm:justify-end">
        <span className="max-sm:flex max-sm:items-baseline max-sm:gap-2 sm:text-right">
          <span className="display-sm block text-xl" data-numeric="">
            {formatWholeLira(Math.abs(gap))}
          </span>
          <span className="block text-sm text-muted-foreground">
            {gap >= 0 ? 'daha fazla' : 'daha az'}
          </span>
        </span>
        <ArrowRight
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
        <span className="sr-only">{hint}</span>
      </span>
    </button>
  );
}
