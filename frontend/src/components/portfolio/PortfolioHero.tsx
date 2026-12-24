import { useMemo, useState, type ReactNode } from 'react';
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
  const [picked, setPicked] = useState<string>('USDTRY=X');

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
    <Card className="p-5 sm:p-7">
      <p className="text-sm text-muted-foreground">Portföy Değeri</p>
      <p
        className={cn(
          'display mt-1.5 text-[clamp(2rem,9vw,2.75rem)] leading-none',
          masked && 'select-none blur-md'
        )}
      >
        <AnimatedNumber value={summary.totalValue} format="currency" />
      </p>
      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <Change
          label="Bugün"
          value={summary.dailyChange}
          percent={summary.dailyChangePercent}
          masked={masked}
        />
        <Change
          label="Toplam"
          value={summary.totalProfit}
          percent={summary.totalProfitPercent}
          masked={masked}
        />
      </dl>

      {outcomes.length > 0 && (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="text-sm text-muted-foreground" role="status">
            {compare && (
              <>
                Aynı parayla {compare.name.replace(/^[^B]/u, (c) => c.toLocaleLowerCase('tr'))}{' '}
                alsaydınız{' '}
                <span
                  className={cn('font-semibold text-foreground', masked && 'select-none blur-sm')}
                  data-numeric=""
                >
                  {formatCurrency(Math.abs(compare.gap))}
                </span>{' '}
                {compare.gap > 0 ? 'daha fazlanız' : 'daha azınız'} olurdu.
              </>
            )}
          </p>
          <Segmented
            label="Neyle karşılaştırılsın"
            value={picked}
            options={outcomes.map((item) => ({ value: item.symbol, label: item.name }))}
            onChange={setPicked}
          />
        </div>
      )}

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
          <p className="flex h-full items-center justify-center rounded-xl bg-muted/60 px-6 text-center text-sm text-muted-foreground">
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
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <Key className="bg-line-a">Portföyünüz</Key>
          {compare && <Key className="bg-line-b">{compare.name}</Key>}
          {history.data && history.data.missing > 0 && (
            <span>Fiyat geçmişi alınamayan {history.data.missing} pozisyon grafikte yok.</span>
          )}
        </p>
        <Segmented label="Grafik aralığı" value={range} options={RANGES} onChange={setRange} />
      </div>
    </Card>
  );
}

function Change({
  label,
  value,
  percent,
  masked,
}: {
  label: string;
  value: number;
  percent: number;
  masked: boolean;
}) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">
        <Money value={value} signed className={cn(masked && 'select-none blur-sm')} />{' '}
        <Percent value={percent} />
      </dd>
    </div>
  );
}

function Key({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className={cn('h-0.5 w-4 rounded-full', className)} />
      {children}
    </span>
  );
}
