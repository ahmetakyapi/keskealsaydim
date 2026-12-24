import { useMemo, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { GapChart } from '@/components/wish/GapChart';
import { Panel } from '@/components/ui/panel';
import { Money, Percent } from '@/components/ui/value';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { downsample } from '@/lib/chart';
import { legPrice } from '@/lib/compare';
import { companyName, displaySymbol } from '@/lib/symbols';
import {
  cn,
  formatCurrency,
  formatLongDate,
  formatNumber,
  formatPercentValue,
  formatQuantity,
} from '@/lib/utils';
import type { CompareResultData } from '@/types';

interface CompareResultViewProps {
  symbolA: string;
  symbolAName: string;
  symbolB: string;
  symbolBName: string;
  startDate: string;
  endDate: string;
  amount: number;
  amountType: 'MONEY' | 'QUANTITY';
  result: CompareResultData;
  /** Save and share, beside the verdict they act on. */
  actions?: ReactNode;
}

/**
 * The comparison verdict. Shared by the interactive page and the public share
 * link so both always tell the same story.
 *
 * Labels come from the *result*, never from live form state (swapping the
 * inputs used to relabel a finished calculation), and the amount difference
 * keeps its sign. A leg is named by its line's colour; green and red are left
 * to gains and losses.
 */
export function CompareResultView({
  symbolA,
  symbolAName,
  symbolB,
  symbolBName,
  startDate,
  endDate,
  amount,
  amountType,
  result,
  actions,
}: CompareResultViewProps) {
  const { symbolA: legA, symbolB: legB, difference, metrics, series } = result;

  const winnerIsB = difference.winnerSymbol === 'B';
  const tie = Math.abs(difference.percentagePoints) < 0.005;
  const nameA = companyName(symbolA, symbolAName);
  const nameB = companyName(symbolB, symbolBName);
  const gap = Math.abs(legB.endValue - legA.endValue);

  const chart = useMemo(() => {
    const points = downsample(series ?? [], 320);
    return {
      dates: points.map((point) => point.date),
      a: points.map((point) => point.valueA),
      b: points.map((point) => point.valueB),
    };
  }, [series]);

  const rows: Array<{
    label: string;
    hint?: string;
    a: ReactNode;
    b: ReactNode;
  }> = [
    {
      label: 'Alış Fiyatı',
      a: legPrice(legA.startPrice, legA.startRate, legA.currency),
      b: legPrice(legB.startPrice, legB.startRate, legB.currency),
    },
    {
      label: 'Son Fiyat',
      a: legPrice(legA.endPrice, legA.endRate, legA.currency),
      b: legPrice(legB.endPrice, legB.endRate, legB.currency),
    },
    {
      label: 'Adet',
      a: formatQuantity(legA.quantity),
      b: formatQuantity(legB.quantity),
    },
    {
      label: 'Kâr / Zarar',
      a: <Money value={legA.profit} signed />,
      b: <Money value={legB.profit} signed />,
    },
    {
      label: 'En Yüksek Değer',
      a: formatCurrency(legA.bestValue),
      b: formatCurrency(legB.bestValue),
    },
    {
      label: 'En Düşük Değer',
      a: formatCurrency(legA.worstValue),
      b: formatCurrency(legB.worstValue),
    },
    {
      label: 'En Sert Düşüş',
      hint: 'Dönem içinde bir zirveden sonraki dibe kadar yaşanan en büyük kayıp.',
      a: formatPercentValue(legA.maxDrawdown),
      b: formatPercentValue(legB.maxDrawdown),
    },
    {
      label: 'Yıllık Oynaklık',
      hint: 'Fiyatın bir yılda ne kadar dalgalandığı. Yüksek değer, daha sert iniş çıkış demektir.',
      a: formatPercentValue(metrics.symbolAVolatility),
      b: formatPercentValue(metrics.symbolBVolatility),
    },
  ];

  return (
    <div className="space-y-4">
      <Card className="stage overflow-hidden border-0">
        <div className="flex flex-wrap items-start justify-between gap-4 p-5 pb-0 sm:p-7 sm:pb-0">
          <div className="min-w-0 max-w-4xl flex-[1_1_20rem]">
            <p className="text-sm text-muted-foreground">
              {formatLongDate(startDate)} tarihinde{' '}
              {amountType === 'MONEY'
                ? `${formatCurrency(amount)} ile`
                : `${formatQuantity(amount)} adet`}
              {endDate < new Date().toISOString().slice(0, 10) &&
                `, ${formatLongDate(endDate)} değeri`}
            </p>
            <h2 className="display-sm mt-3 text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.12] tracking-[-0.03em]">
              {tie ? (
                'İki seçenek de neredeyse aynı sonucu verdi.'
              ) : winnerIsB ? (
                <>
                  {nameB} alsaydınız <span data-numeric="">{formatCurrency(gap)}</span> daha
                  fazlanız olurdu.
                </>
              ) : (
                // The bought stock won; say it was the better call instead of
                // telling the reader to buy what they already hold.
                <>
                  İyi ki {nameA} almışsınız. {nameB}{' '}
                  <span data-numeric="">{formatCurrency(gap)}</span> daha az kazandırırdı.
                </>
              )}
            </h2>
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>

        <div className="mt-6 grid gap-px border-y border-border bg-border grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
          <LegTotal
            label="Aldığınız"
            name={nameA}
            value={legA.endValue}
            percent={legA.profitPercent}
            tone="bg-line-a"
          />
          <LegTotal
            label="Alabileceğiniz"
            name={nameB}
            value={legB.endValue}
            percent={legB.profitPercent}
            tone="bg-line-b"
          />
        </div>

        {chart.dates.length < 2 ? (
          <p className="px-5 py-16 text-center text-sm text-muted-foreground">
            Grafik için yeterli veri yok.
          </p>
        ) : (
          <GapChart
            {...chart}
            inset
            nameA={displaySymbol(symbolA)}
            nameB={displaySymbol(symbolB)}
            className="h-[21rem] pb-4 pt-6 sm:h-[27rem]"
          />
        )}
      </Card>

      <Panel
        title="Yan Yana"
        description={`${formatNumber(metrics.tradingDays, 0)} işlem gününün kapanışıyla. Tutarlar her günün kuruyla liraya çevrildi.`}
      >
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <td className="py-3" />
              {[
                { symbol: symbolA, tone: 'bg-primary' },
                { symbol: symbolB, tone: 'bg-path-b' },
              ].map((item) => (
                <th
                  key={item.symbol}
                  scope="col"
                  className="py-3 pl-2 sm:w-[30%] sm:pl-3 text-right font-semibold"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', item.tone)} aria-hidden="true" />
                    {displaySymbol(item.symbol)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-border/60 last:border-0">
                <th scope="row" className="py-3 text-left font-normal text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    {row.label}
                    {row.hint && <Hint label={row.label}>{row.hint}</Hint>}
                  </span>
                </th>
                <td
                  className="whitespace-nowrap py-3 pl-2 text-right font-medium sm:pl-3"
                  data-numeric=""
                >
                  {row.a}
                </td>
                <td
                  className="whitespace-nowrap py-3 pl-2 text-right font-medium sm:pl-3"
                  data-numeric=""
                >
                  {row.b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 rounded-xl bg-muted/60 px-4 py-3 text-sm">
          {correlationText(metrics.correlation)}{' '}
          <span className="text-muted-foreground" data-numeric="">
            Korelasyon {formatNumber(metrics.correlation, 2)}
          </span>
        </p>
      </Panel>
    </div>
  );
}

function correlationText(value: number): string {
  if (value > 0.7) return 'Bu iki hisse neredeyse birlikte hareket ediyor.';
  if (value > 0.3) return 'Bu iki hisse kısmen birlikte hareket ediyor.';
  if (value > -0.3) return 'Bu iki hisse birbirinden büyük ölçüde bağımsız.';
  return 'Bu iki hisse çoğunlukla ters yönde hareket ediyor.';
}

function LegTotal({
  label,
  name,
  value,
  percent,
  tone,
}: {
  label: string;
  name: string;
  value: number;
  percent: number;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-4 bg-card px-5 py-4 sm:px-7 sm:py-5">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm">
          <span className={cn('h-2 w-2 shrink-0 rounded-full', tone)} aria-hidden="true" />
          <span className="truncate">
            <span className="text-muted-foreground">{label}:</span> {name}
          </span>
        </p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <span className="display text-2xl sm:text-3xl">
            <AnimatedNumber value={value} format="currency" />
          </span>
          <Percent value={percent} className="text-sm font-medium" />
        </p>
      </div>
    </div>
  );
}

function Hint({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`${label} nedir?`}
          className="relative text-muted-foreground transition-colors after:absolute after:-inset-3 hover:text-foreground"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  );
}
