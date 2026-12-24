import { useMemo, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { RidgeChart } from '@/components/scene/RidgeChart';
import { useFarSeries } from '@/components/scene/useFarSeries';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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

const EMPTY = { dates: [], a: [], b: [] };
const PLOT = {
  wide: { today: 0.82, top: 0.55, floor: 0.15 },
  tall: { today: 0.68, top: 0.44, floor: 0.15 },
};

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

  const { far } = useFarSeries();
  const wide = useMediaQuery('(min-width: 1024px)');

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
      <Card className="overflow-hidden">
        <RidgeChart
          {...(chart.dates.length > 1 ? chart : EMPTY)}
          nameA={displaySymbol(symbolA)}
          nameB={displaySymbol(symbolB)}
          noteA={<Percent value={legA.profitPercent} className="text-xs font-medium sm:text-sm" />}
          noteB={<Percent value={legB.profitPercent} className="text-xs font-medium sm:text-sm" />}
          far={far}
          plot={wide ? PLOT.wide : PLOT.tall}
          sun={wide ? [0.88, 0.7] : [0.84, 0.6]}
          className="h-[38rem] lg:h-[40rem]"
        >
          <div className="pointer-events-none relative flex flex-wrap items-start justify-between gap-5 p-5 sm:p-8 [&_button]:pointer-events-auto">
            <div className="min-w-0 max-w-3xl flex-[1_1_20rem]">
              <p className="text-sm text-foreground/80">
                {formatLongDate(startDate)} tarihinde{' '}
                {amountType === 'MONEY'
                  ? `${formatCurrency(amount)} ile`
                  : `${formatQuantity(amount)} adet`}
                {endDate < new Date().toISOString().slice(0, 10) &&
                  `, ${formatLongDate(endDate)} değeri`}
              </p>
              <h2 className="display mt-3 text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.1]">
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
          {chart.dates.length < 2 && (
            <p className="absolute inset-x-0 bottom-10 text-center text-sm text-muted-foreground">
              Grafik için yeterli veri yok.
            </p>
          )}
        </RidgeChart>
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
                { symbol: symbolA, tone: 'bg-line-a' },
                { symbol: symbolB, tone: 'bg-line-b' },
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
