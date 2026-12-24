import { useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Segmented } from '@/components/ui/segmented';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { GapChart } from '@/components/wish/GapChart';
import { Money, Percent } from '@/components/ui/value';
import { usePortfolioHistory } from '@/hooks/useQueries';
import {
  alternativeOutcomes,
  sliceHistory,
  withLiveValue,
  type AlternativeOutcome,
  type HistoryRange,
} from '@/lib/portfolio';
import { cn, formatCurrency } from '@/lib/utils';
import type { PortfolioSummary } from '@/types';

const RANGES: ReadonlyArray<{ value: HistoryRange; label: string }> = [
  { value: '1A', label: '1A' },
  { value: '3A', label: '3A' },
  { value: '6A', label: '6A' },
  { value: '1Y', label: '1Y' },
  { value: 'ALL', label: 'Tümü' },
];

/**
 * The dashboard's opening statement: what the portfolio is worth, how it got
 * there, and the question the whole product asks — what the same money would
 * have become somewhere else. Picking an alternative draws it on the chart.
 */
export function PortfolioHero({ summary, masked }: { summary: PortfolioSummary; masked: boolean }) {
  const history = usePortfolioHistory();
  const [range, setRange] = useState<HistoryRange>('ALL');
  const [picked, setPicked] = useState<string | null>('USDTRY=X');

  const all = useMemo(
    () => (history.data ? withLiveValue(history.data, summary.totalValue) : []),
    [history.data, summary.totalValue]
  );
  const points = useMemo(() => sliceHistory(all, range), [all, range]);
  const outcomes = useMemo(
    () => (history.data ? alternativeOutcomes(history.data, all) : []),
    [history.data, all]
  );
  const compare = outcomes.find((item) => item.symbol === picked) ?? null;

  return (
    <Card className="stage grid border-0 overflow-hidden xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0 p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Portföy Değeri</p>
            <p
              className={cn(
                'display mt-2 text-[clamp(2rem,9vw,3.25rem)] leading-none',
                masked && 'select-none blur-md'
              )}
            >
              <AnimatedNumber value={summary.totalValue} format="currency" />
            </p>
          </div>
          <dl className="flex gap-6 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Bugün</dt>
              <dd className="mt-1 font-semibold">
                <Money
                  value={summary.dailyChange}
                  signed
                  className={cn('block', masked && 'select-none blur-sm')}
                />
                <Percent value={summary.dailyChangePercent} className="text-xs font-medium" />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Toplam Kâr / Zarar</dt>
              <dd className="mt-1 font-semibold">
                <Money
                  value={summary.totalProfit}
                  signed
                  className={cn('block', masked && 'select-none blur-sm')}
                />
                <Percent value={summary.totalProfitPercent} className="text-xs font-medium" />
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 h-60 sm:h-72">
          {history.isError ? (
            <ErrorState
              error={history.error}
              title="Geçmiş değer alınamadı"
              onRetry={() => void history.refetch()}
              retrying={history.isFetching}
              compact
            />
          ) : history.isLoading ? (
            <ShimmerBlock className="h-full w-full" />
          ) : points.length < 2 ? (
            <p className="flex h-full items-center justify-center rounded-xl border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
              Grafik, ilk alışınızdan sonraki işlem gününde çizilmeye başlar.
            </p>
          ) : (
            <GapChart
              dates={points.map((point) => point.date)}
              a={points.map((point) => point.value)}
              b={compare ? points.map((point) => point.alt[compare.symbol]) : null}
              nameA="Portföyünüz"
              nameB={compare?.name}
              masked={masked}
              className="h-full"
            />
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <Segmented label="Grafik aralığı" value={range} options={RANGES} onChange={setRange} />
          <p className="text-xs text-muted-foreground">
            {history.data && history.data.missing > 0
              ? `Fiyat geçmişi alınamayan ${history.data.missing} pozisyon grafikte yok.`
              : 'Yeni alış yaptığınız günlerde çizgi yükselir.'}
          </p>
        </div>
      </div>

      <div className="flex flex-col border-t border-border bg-surface p-5 sm:p-6 xl:border-l xl:border-t-0">
        <h2 className="display-sm text-lg leading-snug">Aynı Parayı Başka Yere Koysaydınız</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Her alışınızı aynı gün, aynı tutarla bunlardan birine yapmış olsaydınız bugün:
        </p>

        <div className="mt-4 flex flex-1 flex-col gap-2 lg:flex-row xl:flex-col">
          {history.isLoading
            ? Array.from({ length: 3 }, (_, index) => (
                <ShimmerBlock key={index} className="min-h-[4.25rem] w-full flex-1" />
              ))
            : outcomes.map((item) => (
                <AlternativeButton
                  key={item.symbol}
                  item={item}
                  active={item.symbol === picked}
                  masked={masked}
                  onClick={() =>
                    setPicked((current) => (current === item.symbol ? null : item.symbol))
                  }
                />
              ))}
          {!history.isLoading && outcomes.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Karşılaştırma için fiyat geçmişi şu anda alınamıyor.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

function AlternativeButton({
  item,
  active,
  masked,
  onClick,
}: {
  item: AlternativeOutcome;
  active: boolean;
  masked: boolean;
  onClick: () => void;
}) {
  const better = item.gap > 0;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex min-h-[4.25rem] flex-1 items-center justify-between gap-3 lg:max-xl:flex-col lg:max-xl:items-start rounded-xl border px-4 py-3 text-left transition-colors duration-300',
        active
          ? 'border-path-b bg-surface-raised'
          : 'border-border bg-card hover:border-foreground/20'
      )}
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-sm font-medium">
          <span
            aria-hidden="true"
            className={cn(
              'h-0 w-4 border-t-[3px] transition-colors',
              active ? 'border-path-b' : 'border-muted-foreground/40'
            )}
          />
          {item.name}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          <span className={cn(masked && 'select-none blur-sm')} data-numeric="">
            {formatCurrency(Math.abs(item.gap))}
          </span>{' '}
          {better ? 'daha fazla' : 'daha az'}
        </span>
      </span>
      <span
        className={cn('text-base font-semibold', masked && 'select-none blur-sm')}
        data-numeric=""
      >
        {formatCurrency(item.value)}
      </span>
    </button>
  );
}
