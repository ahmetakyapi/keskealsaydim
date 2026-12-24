import { useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Segmented } from '@/components/ui/segmented';
import { RidgeChart } from '@/components/scene/RidgeChart';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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

const PLOT = {
  wide: { today: 0.8, top: 0.52, floor: 0.16 },
  tall: { today: 0.68, top: 0.44, floor: 0.16 },
};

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

  const wide = useMediaQuery('(min-width: 1024px)');
  const a = useMemo(() => points.map((point) => point.value), [points]);
  const b = useMemo(
    () => (picked ? points.map((point) => point.alt[picked] ?? 0) : null),
    [points, picked]
  );
  // The alternatives not on the chart stand behind it as far ridges.
  const far = useMemo(
    () =>
      outcomes
        .filter((item) => item.symbol !== picked)
        .map((item) => ({
          id: item.symbol,
          values: points.map((point) => point.alt[item.symbol]),
        })),
    [outcomes, picked, points]
  );
  const drawn = points.length > 1;

  return (
    <Card className="overflow-hidden">
      <RidgeChart
        dates={drawn ? points.map((point) => point.date) : []}
        a={drawn ? a : []}
        b={compare && drawn ? b : null}
        nameA="Portföyünüz"
        nameB={compare?.name}
        far={drawn ? far : undefined}
        masked={masked}
        plot={wide ? PLOT.wide : PLOT.tall}
        sun={wide ? [0.87, 0.78] : [0.84, 0.86]}
        className="h-[36rem] lg:h-[33rem]"
      >
        <div className="pointer-events-none relative p-5 sm:p-7 [&_button]:pointer-events-auto">
          <p className="text-sm text-foreground/80">Portföy Değeri</p>
          <p
            className={cn(
              'display mt-1.5 text-[2.4rem] lg:text-[4rem] leading-none',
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
          {compare && (
            <p className="mt-5 max-w-sm text-foreground/80" role="status">
              Aynı parayla {compare.name.replace(/^[^B]/u, (c) => c.toLocaleLowerCase('tr'))}{' '}
              alsaydınız{' '}
              <span
                className={cn('font-semibold text-foreground', masked && 'select-none blur-sm')}
                data-numeric=""
              >
                {formatCurrency(Math.abs(compare.gap))}
              </span>{' '}
              {compare.gap > 0 ? 'daha fazlanız' : 'daha azınız'} olurdu.
            </p>
          )}
        </div>

        {!drawn && (
          <div className="absolute inset-x-5 bottom-8 mx-auto max-w-md">
            {history.isError ? (
              <div className="rounded-3xl bg-card">
                <ErrorState
                  error={history.error}
                  title="Geçmiş değer alınamadı"
                  onRetry={() => void history.refetch()}
                  retrying={history.isFetching}
                  compact
                />
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground" role="status">
                {history.isLoading
                  ? 'Geçmiş değer hesaplanıyor…'
                  : 'Grafik, ilk alışınızdan sonraki işlem gününde çizilmeye başlar.'}
              </p>
            )}
          </div>
        )}
      </RidgeChart>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-5 pt-2 sm:px-7 sm:pb-6">
        {outcomes.length > 0 && (
          <Segmented
            label="Neyle karşılaştırılsın"
            value={picked}
            options={outcomes.map((item) => ({ value: item.symbol, label: item.name }))}
            onChange={setPicked}
          />
        )}
        <Segmented label="Grafik aralığı" value={range} options={RANGES} onChange={setRange} />
        {history.data && history.data.missing > 0 && (
          <p className="w-full text-xs text-muted-foreground">
            Fiyat geçmişi alınamayan {history.data.missing} pozisyon grafikte yok.
          </p>
        )}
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
