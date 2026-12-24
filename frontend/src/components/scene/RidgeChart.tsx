import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { dateTickFormatter } from '@/lib/chart';
import {
  chartRidge,
  farRidge,
  heightScale,
  ridgeLine,
  spreadLabels,
  type Plot,
  type Ridge,
} from '@/lib/ridge';
import { cn, formatCurrency, formatLongDate, formatWholeLira } from '@/lib/utils';
import { RidgeScene, type SceneLand } from './RidgeScene';

const DATE_STOPS = [0, 0.25, 0.5, 0.75, 1] as const;

export interface FarSeries {
  id: string;
  values: number[];
}

interface RidgeChartProps {
  dates: string[];
  /** The path taken. */
  a: number[];
  /** The path not taken. */
  b?: number[] | null;
  nameA: string;
  nameB?: string;
  /** A short line under each end value, e.g. its return. */
  noteA?: ReactNode;
  noteB?: ReactNode;
  /** Other real histories, painted behind as far mountains. */
  far?: FarSeries[];
  /** Hides every figure. */
  masked?: boolean;
  /** Heights the money may use, as fractions of the whole scene. */
  plot?: Plot;
  sun?: [number, number];
  alive?: boolean;
  /** What stands in the sky. */
  children?: ReactNode;
  className?: string;
}

const WIDE: Plot = { today: 0.82, top: 0.56, floor: 0.2 };

/**
 * The chart as a place: two histories of the same money are the two nearest
 * ridges, and the ground showing between them is the gap. The land
 * stops at today. The ruler reads any day by pointer, touch or arrow keys.
 */
export function RidgeChart({
  dates,
  a,
  b,
  nameA,
  nameB = '',
  noteA,
  noteB,
  far,
  masked = false,
  plot = WIDE,
  sun,
  alive,
  children,
  className,
}: RidgeChartProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const lineA = useRef<SVGPathElement>(null);
  const lineB = useRef<SVGPathElement>(null);
  const last = dates.length - 1;
  const ready = last > 0;
  const { today } = plot;

  const heightOf = useMemo(() => heightScale(b ? [a, b] : [a], plot), [a, b, plot]);

  const lands = useMemo<SceneLand[]>(() => {
    const behind = (far ?? []).slice(0, 5).map((item, index, list) => {
      // Farthest first: paler, higher and calmer.
      const depth = 1 - index / Math.max(1, list.length);
      return {
        id: `far-${index}`,
        heights: farRidge(
          index % 2 ? [...item.values].reverse() : item.values,
          plot.floor + 0.02 + depth * (plot.top - plot.floor) * 0.34,
          (plot.top - plot.floor) * (0.42 + 0.2 * depth)
        ),
        near: 0.06 + (1 - depth) * 0.3,
      };
    });
    if (!ready) return behind;

    const pair: SceneLand[] = [
      { id: 'a', heights: chartRidge(a, heightOf, today), near: 0.78, tint: 'a', ends: true },
    ];
    if (b)
      pair.push({
        id: 'b',
        heights: chartRidge(b, heightOf, today),
        near: 0.78,
        tint: 'b',
        ends: true,
      });
    // The lower ridge stands in front, or it would never be seen.
    pair.sort((one, two) => mean(two.heights) - mean(one.heights));
    pair[pair.length - 1].near = 1;
    if (pair.length > 1) pair[0].near = 0.6;
    return [...behind, ...pair];
  }, [a, b, far, heightOf, plot, ready, today]);

  const trace = useCallback(
    (ridges: ReadonlyMap<string, Ridge>) => {
      const land = { a: ridges.get('a'), b: ridges.get('b') };
      lineA.current?.setAttribute('d', land.a ? ridgeLine(land.a, today) : '');
      lineB.current?.setAttribute('d', land.b ? ridgeLine(land.b, today) : '');
    },
    [today]
  );

  const index = Math.min(picked ?? last, last);
  const x = ready ? (index / last) * today * 100 : 0;
  const yOf = (value: number) => (1 - heightOf(value)) * 100;
  const diff = b && ready ? b[index] - a[index] : 0;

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

  const dateTicks = useMemo(() => {
    if (!ready) return [];
    const format = dateTickFormatter(dates[0], dates[last]);
    const seen = new Set<string>();
    return DATE_STOPS.map((stop) => ({ stop, text: format(dates[Math.round(stop * last)]) }))
      .reverse()
      .filter(({ text }) => !seen.has(text) && seen.add(text));
  }, [dates, last, ready]);

  const [topA, topB] =
    ready && b
      ? spreadLabels(yOf(a[last]), yOf(b[last]), noteA ? 15 : 12.5)
      : ready
        ? [yOf(a[last]), 0]
        : [0, 0];

  const summary = !ready
    ? ''
    : masked
      ? formatLongDate(dates[index])
      : `${formatLongDate(dates[index])}, ${nameA} ${formatCurrency(a[index])}` +
        (b ? `, ${nameB} ${formatCurrency(b[index])}` : '');

  return (
    <div className={cn('scene relative isolate overflow-hidden', className)}>
      <RidgeScene lands={lands} today={today} sun={sun} alive={alive} onFrame={trace} />

      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {(['b', 'a'] as const).map((side) => (
          <path
            key={side}
            ref={side === 'a' ? lineA : lineB}
            fill="none"
            className={side === 'a' ? 'stroke-line-a' : 'stroke-line-b'}
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      {ready && (
        <>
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
            className="absolute bottom-0 left-0 cursor-crosshair touch-pan-y select-none"
            style={{ width: `${today * 100}%`, height: `${(plot.top + 0.04) * 100}%` }}
          />

          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {picked === null ? (
              <>
                {b && (
                  <End
                    x={today}
                    y={yOf(b[last])}
                    label={topB}
                    name={nameB}
                    value={b[last]}
                    tone="b"
                    masked={masked}
                    note={noteB}
                  />
                )}
                <End
                  x={today}
                  y={yOf(a[last])}
                  label={topA}
                  name={nameA}
                  value={a[last]}
                  tone="a"
                  masked={masked}
                  note={noteA}
                />
              </>
            ) : (
              <>
                <span
                  className="absolute bottom-0 w-px bg-foreground/35"
                  style={{
                    left: `${x}%`,
                    top: `${Math.min(yOf(a[index]), b ? yOf(b[index]) : 100)}%`,
                  }}
                />
                {b && <Dot x={x} y={yOf(b[index])} className="bg-line-b" />}
                <Dot x={x} y={yOf(a[index])} className="bg-line-a" />
                <div
                  className="absolute whitespace-nowrap rounded-2xl bg-popover/95 px-4 py-3 text-sm text-popover-foreground shadow-lg"
                  style={{
                    bottom: `${(plot.floor + 0.02) * 100}%`,
                    ...(x > 45
                      ? { right: `calc(${100 - x}% + 1rem)` }
                      : { left: `calc(${x}% + 1rem)` }),
                  }}
                >
                  <p className="text-xs text-muted-foreground">{formatLongDate(dates[index])}</p>
                  {!masked && (
                    <div
                      className="mt-1 grid grid-cols-[auto_auto] gap-x-5 gap-y-0.5"
                      data-numeric=""
                    >
                      <span>{nameA}</span>
                      <span className="text-right font-semibold">{formatCurrency(a[index])}</span>
                      {b && (
                        <>
                          <span>{nameB}</span>
                          <span className="text-right font-semibold">
                            {formatCurrency(b[index])}
                          </span>
                          <span className="text-muted-foreground">Fark</span>
                          <span className="text-right font-semibold">
                            {formatCurrency(Math.abs(diff))}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            <div
              className="absolute bottom-4 left-0 h-5 text-xs text-muted-foreground"
              style={{ width: `${today * 100}%` }}
            >
              {dateTicks.map(({ stop, text }) => (
                <span
                  key={stop}
                  className={cn(
                    'absolute whitespace-nowrap',
                    stop > 0 && '-translate-x-1/2',
                    stop === 0 && 'pl-4 sm:pl-6',
                    (stop === 0.25 || stop === 0.75) && 'max-lg:hidden'
                  )}
                  style={{ left: `${stop * 100}%` }}
                >
                  {text}
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      {children}
    </div>
  );
}

function mean(ridge: Ridge): number {
  let sum = 0;
  for (const height of ridge) sum += height;
  return sum / ridge.length;
}

/** Where a line stops today, with its name and what it is worth. */
function End({
  x,
  y,
  label,
  name,
  value,
  tone,
  masked,
  note,
}: {
  x: number;
  y: number;
  label: number;
  name: string;
  value: number;
  tone: 'a' | 'b';
  masked: boolean;
  note?: ReactNode;
}) {
  return (
    <>
      <Dot x={x * 100} y={y} className={tone === 'a' ? 'bg-line-a' : 'bg-line-b'} />
      <span
        className="absolute ml-2.5 -translate-y-1/2 rounded-xl bg-background/90 px-2.5 py-1.5 text-xs leading-tight transition-[top] duration-1000 ease-in-out sm:ml-4 sm:px-3 sm:py-2 sm:text-sm"
        style={{ left: `${x * 100}%`, top: `${label}%` }}
      >
        <span className="block text-foreground/80">{name}</span>
        {!masked && (
          <span className="block font-semibold sm:text-lg" data-numeric="">
            {formatWholeLira(value)}
          </span>
        )}
        {note}
      </span>
    </>
  );
}

function Dot({ x, y, className }: { x: number; y: number; className: string }) {
  return (
    <span
      className={cn(
        'absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-background/80',
        className
      )}
      style={{ left: `${x}%`, top: `${y}%` }}
    />
  );
}
