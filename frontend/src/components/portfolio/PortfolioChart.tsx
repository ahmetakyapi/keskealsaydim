import { useMemo } from 'react';
import {
  Area,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useChartPalette } from '@/hooks/useChartPalette';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { axisDefaults, dateTickFormatter, monthStartTicks } from '@/lib/chart';
import { formatCompactCurrency, formatCurrency, formatLongDate } from '@/lib/utils';
import type { PortfolioHistoryPoint } from '@/types';

interface PortfolioChartProps {
  points: PortfolioHistoryPoint[];
  /** The alternative drawn as a dashed line, if one is picked. */
  compare?: { symbol: string; name: string } | null;
  /** Hides every figure (axis and tooltip) when values are masked. */
  masked?: boolean;
}

export default function PortfolioChart({ points, compare, masked = false }: PortfolioChartProps) {
  const palette = useChartPalette();
  const reduced = usePrefersReducedMotion();

  const data = useMemo(
    () =>
      points.map((point) => ({
        date: point.date,
        value: point.value,
        other: compare ? point.alt[compare.symbol] : undefined,
      })),
    [points, compare]
  );
  const dates = useMemo(() => points.map((point) => point.date), [points]);
  const tickDate = useMemo(() => dateTickFormatter(dates[0], dates[dates.length - 1]), [dates]);
  const ticks = useMemo(() => monthStartTicks(dates), [dates]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="portfolio-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.series[0]} stopOpacity={0.28} />
            <stop offset="100%" stopColor={palette.series[0]} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="date"
          {...axisDefaults(palette)}
          minTickGap={56}
          ticks={ticks}
          tickFormatter={tickDate}
          tickMargin={8}
        />
        <YAxis
          {...axisDefaults(palette)}
          orientation="right"
          width={masked ? 0 : 58}
          hide={masked}
          domain={['auto', 'auto']}
          tickCount={4}
          tickFormatter={(value: number) => formatCompactCurrency(value)}
        />
        <RechartsTooltip
          cursor={{ stroke: palette.muted, strokeOpacity: 0.4 }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length || masked) return null;
            const row = payload[0].payload as (typeof data)[number];
            return (
              <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs shadow-xl">
                <p className="text-muted-foreground">{formatLongDate(String(label))}</p>
                <p className="mt-1 flex justify-between gap-4 font-semibold" data-numeric="">
                  <span className="font-medium text-primary">Portföyünüz</span>
                  {formatCurrency(row.value)}
                </p>
                {compare && row.other !== undefined && (
                  <p className="mt-0.5 flex justify-between gap-4" data-numeric="">
                    <span className="text-secondary">{compare.name}</span>
                    {formatCurrency(row.other)}
                  </p>
                )}
              </div>
            );
          }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={palette.series[0]}
          strokeWidth={2.25}
          fill="url(#portfolio-fill)"
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0 }}
          isAnimationActive={!reduced}
          animationDuration={900}
        />
        {compare && (
          <Line
            type="monotone"
            dataKey="other"
            stroke={palette.series[1]}
            strokeWidth={1.75}
            strokeDasharray="5 5"
            dot={false}
            activeDot={{ r: 3, strokeWidth: 0 }}
            isAnimationActive={!reduced}
            animationDuration={600}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
