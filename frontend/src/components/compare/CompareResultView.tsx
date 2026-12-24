import { useMemo, type ReactNode } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Panel } from '@/components/ui/panel';
import { SymbolMark } from '@/components/ui/symbol-mark';
import { Money, Percent } from '@/components/ui/value';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useChartPalette } from '@/hooks/useChartPalette';
import { axisDefaults, dateTickFormatter, downsample, monthStartTicks } from '@/lib/chart';
import { legPrice } from '@/lib/compare';
import { companyName, displaySymbol } from '@/lib/symbols';
import {
  cn,
  formatCompact,
  formatCurrency,
  formatDate,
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
  const palette = useChartPalette();
  const { symbolA: legA, symbolB: legB, difference, metrics, series } = result;

  const winnerIsB = difference.winnerSymbol === 'B';
  const tie = Math.abs(difference.percentagePoints) < 0.005;
  const nameA = companyName(symbolA, symbolAName);
  const nameB = companyName(symbolB, symbolBName);
  const gap = Math.abs(legB.endValue - legA.endValue);

  const chartData = useMemo(
    () =>
      downsample(
        (series ?? []).map((point) => ({
          date: point.date,
          a: point.valueA,
          b: point.valueB,
        })),
        260
      ),
    [series]
  );
  const tickDate = useMemo(() => dateTickFormatter(startDate, endDate), [startDate, endDate]);
  const dateTicks = useMemo(
    () => monthStartTicks(chartData.map((point) => point.date)),
    [chartData]
  );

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
      <Card className="lit-edge overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 p-5 pb-0 sm:p-7 sm:pb-0">
          <div className="min-w-0 max-w-3xl">
            <p className="text-sm text-muted-foreground">
              {formatLongDate(startDate)} tarihinde{' '}
              {amountType === 'MONEY'
                ? `${formatCurrency(amount)} ile`
                : `${formatQuantity(amount)} adet`}
              {endDate < new Date().toISOString().slice(0, 10) &&
                `, ${formatLongDate(endDate)} değeri`}
            </p>
            <h2 className="display-sm mt-3 text-2xl leading-tight sm:text-[2rem]">
              {tie ? (
                'İki seçenek de neredeyse aynı sonucu verdi.'
              ) : winnerIsB ? (
                <>
                  <span className="text-secondary">{nameB}</span> alsaydınız{' '}
                  <span data-numeric="">{formatCurrency(gap)}</span> daha fazlanız olurdu.
                </>
              ) : (
                // The bought stock won; say it was the better call instead of
                // telling the reader to buy what they already hold.
                <>
                  İyi ki <span className="text-primary">{nameA}</span> almışsınız. {nameB}{' '}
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
            symbol={symbolA}
            name={nameA}
            value={legA.endValue}
            percent={legA.profitPercent}
            tone="bg-primary"
          />
          <LegTotal
            label="Alabileceğiniz"
            symbol={symbolB}
            name={nameB}
            value={legB.endValue}
            percent={legB.profitPercent}
            tone="bg-secondary"
          />
        </div>

        <div className="h-[19rem] w-full p-3 pt-5 sm:h-[24rem] sm:p-5 sm:pt-7">
          {chartData.length < 2 ? (
            <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Grafik için yeterli veri yok.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="compare-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={palette.series[winnerIsB ? 1 : 0]}
                      stopOpacity={0.22}
                    />
                    <stop
                      offset="100%"
                      stopColor={palette.series[winnerIsB ? 1 : 0]}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  {...axisDefaults(palette)}
                  minTickGap={48}
                  ticks={dateTicks}
                  tickFormatter={tickDate}
                />
                <YAxis
                  {...axisDefaults(palette)}
                  width={56}
                  domain={['auto', 'auto']}
                  tickFormatter={(value: number) => `₺${formatCompact(value)}`}
                />
                <RechartsTooltip
                  contentStyle={{
                    background: palette.tooltipBg,
                    border: `1px solid ${palette.tooltipBorder}`,
                    borderRadius: 12,
                    color: palette.text,
                    fontSize: 12,
                  }}
                  labelFormatter={(value) => formatDate(String(value))}
                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                />
                {/* The starting capital, so gains and losses read at a glance. */}
                {amountType === 'MONEY' && (
                  <ReferenceLine
                    y={amount}
                    stroke={palette.muted}
                    strokeDasharray="4 4"
                    strokeOpacity={0.6}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey={winnerIsB ? 'b' : 'a'}
                  stroke="none"
                  fill="url(#compare-fill)"
                  tooltipType="none"
                  activeDot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="a"
                  name={displaySymbol(symbolA)}
                  stroke={palette.series[0]}
                  strokeWidth={2.25}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="b"
                  name={displaySymbol(symbolB)}
                  stroke={palette.series[1]}
                  strokeWidth={2.25}
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <Panel
        title="Yan Yana"
        description={`${formatNumber(metrics.tradingDays, 0)} işlem gününün kapanışıyla. Tutarlar her günün kuruyla liraya çevrildi.`}
      >
        <table className="w-full text-[13px] sm:text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <td className="py-3" />
              {[
                { symbol: symbolA, tone: 'bg-primary' },
                { symbol: symbolB, tone: 'bg-secondary' },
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
  symbol,
  name,
  value,
  percent,
  tone,
}: {
  label: string;
  symbol: string;
  name: string;
  value: number;
  percent: number;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-4 bg-card px-5 py-4 sm:px-7 sm:py-5">
      <SymbolMark symbol={symbol} className="max-sm:hidden" />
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
