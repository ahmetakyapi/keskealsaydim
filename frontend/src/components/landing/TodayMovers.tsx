import { useMemo } from 'react';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { Sparkline } from '@/components/ui/sparkline';
import { SymbolMark } from '@/components/ui/symbol-mark';
import { ChangeBadge, Money } from '@/components/ui/value';
import { RevealGroup, RevealItem } from '@/components/Motion';
import { SectionHeading } from '@/components/fx/SectionHeading';
import { useMarketOverview, useSparks } from '@/hooks/useQueries';
import { sparkFor } from '@/lib/spark';
import { baseSymbol } from '@/lib/symbols';

const COUNT = 8;

/**
 * Today's biggest moves, up or down, in one ranked grid. Two columns of
 * gainers and losers left one half empty on every one-sided day.
 *
 * Equities only: a 0,3% currency move and a 6% share move are not the same
 * kind of event.
 */
export function TodayMovers({ onPick }: { onPick: (symbol: string) => void }) {
  const { data, isLoading, isError } = useMarketOverview();

  const movers = useMemo(
    () =>
      (data?.quotes ?? [])
        .filter((quote) => quote.category === 'BIST' || quote.category === 'US')
        .filter((quote) => quote.price > 0 && quote.changePercent !== 0)
        .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
        .slice(0, COUNT),
    [data]
  );
  const { data: sparks } = useSparks(movers.map((quote) => quote.symbol));

  // Nothing to rank on a flat day, and nothing worth a dead panel on failure.
  if (isError || (!isLoading && movers.length === 0)) return null;

  return (
    <section className="relative border-y border-border bg-surface/40">
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:py-28">
        <SectionHeading
          align="left"
          title="Bugünün Keşkeleri"
          description="Şu anda en çok hareket eden hisseler ve son bir ayları. Birini seçin, geçmişte almış olsaydınız ne olurdu görün."
        />

        <RevealGroup
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
          stagger={0.05}
          amount={0.1}
        >
          {isLoading
            ? Array.from({ length: COUNT }, (_, index) => (
                <ShimmerBlock key={index} className="h-44 w-full rounded-2xl" />
              ))
            : movers.map((quote) => (
                <RevealItem key={quote.symbol}>
                  <button
                    type="button"
                    data-spotlight=""
                    onClick={() => onPick(baseSymbol(quote.symbol))}
                    className="group flex h-full w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary/40 active:scale-[0.99] sm:flex-col sm:items-stretch sm:p-5"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-3 sm:flex-none">
                      <SymbolMark symbol={quote.symbol} />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">
                          {baseSymbol(quote.symbol)}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {quote.name}
                        </span>
                      </span>
                    </span>
                    <Sparkline
                      values={sparkFor(sparks, quote.symbol)}
                      // The month's line beside today's change: coloured by its own
                      // direction, a red line sat next to a green badge.
                      tone="brand"
                      className="h-9 w-16 sm:h-14 sm:w-full"
                    />
                    <span className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <Money
                        value={quote.price}
                        currency={quote.currency || 'TRY'}
                        price
                        className="text-sm font-semibold"
                      />
                      <ChangeBadge value={quote.changePercent} size="sm" />
                    </span>
                  </button>
                </RevealItem>
              ))}
        </RevealGroup>
      </div>
    </section>
  );
}
