import { ArrowRight } from 'lucide-react';
import { DuelLine } from '@/components/ui/sparkline';
import { formatWholeLira } from '@/lib/utils';
import type { ShowcasePair } from '@/types';

/** One well-known pair with its real outcome, ready to be opened. */
export function PairCard({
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
  const endA = pair.valuesA[pair.valuesA.length - 1];
  const endB = pair.valuesB[pair.valuesB.length - 1];
  const gap = endB - endA;

  return (
    <button
      type="button"
      onClick={onPick}
      data-spotlight=""
      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-left transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-primary/40 active:scale-[0.99]"
    >
      <span className="block px-6 pt-6">
        <span className="block text-sm text-muted-foreground">
          {pair.years} yıl önce {formatWholeLira(amount)}
        </span>
        <span className="display-sm mt-2 block text-xl leading-snug">
          {pair.nameB} alsaydınız {formatWholeLira(Math.abs(gap))}{' '}
          {gap >= 0 ? 'daha fazlanız' : 'daha azınız'} olurdu
        </span>
      </span>

      <DuelLine valuesA={pair.valuesA} valuesB={pair.valuesB} className="mt-5 h-28 flex-1" />

      <span className="flex items-center justify-between gap-3 border-t border-border px-6 py-4 text-sm">
        <span className="min-w-0 space-y-1">
          <Leg tone="bg-primary" name={pair.nameA} value={endA} />
          <Leg tone="bg-secondary" name={pair.nameB} value={endB} />
        </span>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border transition-colors duration-500 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{hint}</span>
        </span>
      </span>
    </button>
  );
}

function Leg({ tone, name, value }: { tone: string; name: string; value: number }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className={`h-2 w-2 shrink-0 rounded-full ${tone}`} aria-hidden="true" />
      <span className="truncate text-muted-foreground">{name}</span>
      <span className="font-semibold" data-numeric="">
        {formatWholeLira(value)}
      </span>
    </span>
  );
}
