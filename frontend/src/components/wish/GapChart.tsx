import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { dateTickFormatter } from '@/lib/chart';
import { gapPaths, niceTicks } from '@/lib/gap';
import { extentOf, linePath, toPoints } from '@/lib/spark';
import { cn, formatCompactCurrency, formatCurrency, formatLongDate } from '@/lib/utils';

const WIDTH = 1000;
const HEIGHT = 400;
const DATE_STOPS = [0, 0.25, 0.5, 0.75, 1] as const;

interface GapChartProps {
  dates: string[];
  /** The path taken. */
  a: number[];
  /** The path not taken. Without it the chart is one line. */
  b?: number[] | null;
  nameA: string;
  nameB?: string;
  /** The money both started with. */
  baseline?: number;
  /** Hides every figure. */
  masked?: boolean;
  /** Lines run to the edges of a full-width stage; labels keep the page margin. */
  bleed?: boolean;
  /** Same, inside a card: the lines touch its edges, the labels do not. */
  inset?: boolean;
  className?: string;
}

/**
 * Two lines of the same money, with the ground between them filled: amber
 * where the other share was ahead, blue where yours was. The ruler measures
 * the gap on any day, by pointer, touch or arrow keys.
 */
export function GapChart({
  dates,
  a,
  b,
  nameA,
  nameB = '',
  baseline,
  masked = false,
  bleed = false,
  inset = false,
  className,
}: GapChartProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const last = dates.length - 1;

  const shape = useMemo(() => {
    const extent = extentOf(a, b ?? [], baseline ? [baseline] : []);
    const box = { width: WIDTH, height: HEIGHT, pad: 14 };
    const pointsA = toPoints(a, box, extent);
    const pointsB = b ? toPoints(b, box, extent) : [];
    const span = extent.max - extent.min || 1;
    const yOf = (value: number) =>
      ((14 + (1 - (value - extent.min) / span) * (HEIGHT - 28)) / HEIGHT) * 100;
    return {
      lineA: linePath(pointsA),
      lineB: linePath(pointsB),
      gap: gapPaths(pointsA, pointsB),
      ticks: niceTicks(extent.min, extent.max, 4),
      yOf,
    };
  }, [a, b, baseline]);

  const dateTicks = useMemo(() => {
    const format = dateTickFormatter(dates[0], dates[last]);
    const seen = new Set<string>();
    return DATE_STOPS.map((stop) => ({ stop, text: format(dates[Math.round(stop * last)]) }))
      .reverse()
      .filter(({ text }) => !seen.has(text) && seen.add(text));
  }, [dates, last]);

  if (last < 1) return null;

  const index = Math.min(picked ?? last, last);
  const x = (index / last) * 100;
  const yA = shape.yOf(a[index]);
  const yB = b ? shape.yOf(b[index]) : yA;
  const diff = b ? b[index] - a[index] : 0;

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setPicked(Math.round(Math.min(1, Math.max(0, ratio)) * last));
  };

  const step = (event: KeyboardEvent) => {
    const jump = Math.max(1, Math.round(last / 40));
    const next = {
      ArrowLeft: index - jump,
      ArrowRight: index + jump,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setPicked(Math.min(last, Math.max(0, next)));
  };

  const summary = masked
    ? formatLongDate(dates[index])
    : `${formatLongDate(dates[index])}, ${nameA} ${formatCurrency(a[index])}` +
      (b ? `, ${nameB} ${formatCurrency(b[index])}` : '');

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Grafikte gün seçin"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={index}
        aria-valuetext={summary}
        onKeyDown={step}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={() => setPicked(null)}
        onBlur={() => setPicked(null)}
        className="relative min-h-0 flex-1 cursor-crosshair touch-pan-y select-none"
      >
        {!masked &&
          shape.ticks.map((tick) => (
            <div
              key={tick}
              className="pointer-events-none absolute inset-x-0 border-t border-foreground/15"
              style={{ top: `${shape.yOf(tick)}%` }}
            />
          ))}

        <svg
          // A new pair redraws the shape instead of snapping to it.
          key={`${nameA}-${nameB}-${dates[0]}`}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="spark-in absolute inset-0 h-full w-full"
        >
          <path d={shape.gap.a} className="fill-gap-a" />
          <path d={shape.gap.b} className="fill-gap-b" />
          {shape.lineB && (
            <path
              d={shape.lineB}
              fill="none"
              className="stroke-line-b"
              strokeWidth="2.5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <path
            d={shape.lineA}
            fill="none"
            className="stroke-line-a"
            strokeWidth="2.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {!masked && (
          <div
            className={cn(
              'pointer-events-none absolute inset-0',
              bleed && 'stage-gutter',
              inset && 'inset-x-5 sm:inset-x-7'
            )}
            aria-hidden="true"
          >
            <div className="relative h-full">
              {shape.ticks.map((tick) => (
                <span
                  key={tick}
                  className="absolute left-0 -translate-y-full pb-0.5 text-xs text-muted-foreground"
                  style={{ top: `${shape.yOf(tick)}%` }}
                  data-numeric=""
                >
                  {formatCompactCurrency(tick)}
                </span>
              ))}
            </div>
          </div>
        )}

        {picked !== null && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span
              className="absolute w-0.5 -translate-x-1/2 bg-foreground"
              style={{
                left: `${x}%`,
                top: `${Math.min(yA, yB)}%`,
                height: `${Math.abs(yA - yB)}%`,
              }}
            />
            {b && <Dot x={x} y={yB} className="bg-line-b" />}
            <Dot x={x} y={yA} className="bg-line-a" />
            <div
              className="absolute top-0 whitespace-nowrap rounded-xl bg-foreground px-3.5 py-2.5 text-sm text-background shadow-xl"
              style={
                x > 50 ? { right: `calc(${100 - x}% + 1rem)` } : { left: `calc(${x}% + 1rem)` }
              }
            >
              <p className="text-xs opacity-75">{formatLongDate(dates[index])}</p>
              {!masked && (
                <div className="mt-1 grid grid-cols-[auto_auto] gap-x-5 gap-y-0.5" data-numeric="">
                  <span>{nameA}</span>
                  <span className="text-right font-semibold">{formatCurrency(a[index])}</span>
                  {b && (
                    <>
                      <span>{nameB}</span>
                      <span className="text-right font-semibold">{formatCurrency(b[index])}</span>
                      <span className="opacity-75">Fark</span>
                      <span className="text-right font-semibold">
                        {formatCurrency(Math.abs(diff))}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div
        className={cn(
          'pt-2 text-xs text-muted-foreground',
          bleed && 'stage-gutter',
          inset && 'mx-5 sm:mx-7'
        )}
      >
        <div className="relative h-5">
          {dateTicks.map(({ stop, text }) => (
            <span
              key={stop}
              className={cn(
                'absolute whitespace-nowrap',
                stop > 0 && stop < 1 && '-translate-x-1/2',
                (stop === 0.25 || stop === 0.75) && 'max-sm:hidden'
              )}
              style={stop === 1 ? { right: 0 } : { left: `${stop * 100}%` }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Dot({ x, y, className }: { x: number; y: number; className: string }) {
  return (
    <span
      className={cn(
        'absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-foreground',
        className
      )}
      style={{ left: `${x}%`, top: `${y}%` }}
    />
  );
}
