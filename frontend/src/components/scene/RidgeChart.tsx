import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { dateTickFormatter } from '@/lib/chart';
import { heightScale, spreadLabels, type Plot } from '@/lib/ridge';
import { cn, formatCurrency, formatLongDate, formatWholeLira } from '@/lib/utils';
import { dataLands, farLands, type FarSeries } from './lands';
import { RidgeScene, SWEEP_MS, sunRadius, type Place, type SceneLand } from './RidgeScene';

/** A finger that rests this long on the land wants to read it. */
const REST_TO_READ_MS = 140;

const DATE_STOPS = [0, 0.25, 0.5, 0.75, 1] as const;
/** How far above the crest the sun stands over the day someone reads. */
const SUN_LIFT = 0.11;
/** Data this fresh ends today; anything older ends on its own date. */
const FRESH_DAYS = 5;
/** Room one end label needs, in pixels: name and value, and the line under them. */
const LABEL = 76;
const LABEL_NOTE = 98;
/** The same for the one-line figure beside a day's dot. */
const FIGURE = 44;
/** From here on a day's figures stand on its left. */
const TURN = 0.62;

const startFormat = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** What a page needs to put its own marks on the land. */
export interface RidgeView {
  /** The day on show: the one being read, otherwise the last. */
  day: number;
  reading: boolean;
  /** Distances from the left and the top of the picture, in percent. */
  xOf: (day: number) => number;
  yOf: (value: number) => number;
  /** Height of the picture in pixels, to keep labels apart. */
  tall: number;
  /** The sun has reached today; labels at the edge may appear. */
  arrived: boolean;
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
  /** Heights the money may use, as fractions of the land and its sky. */
  plot?: Plot;
  /**
   * Pixels instead of fractions: how high the land stands and how much room is
   * left past today. The picture then grows with what stands in its sky, and
   * the heights in `plot` and `sun` count in lands.
   */
  exact?: { land: number; edge: number };
  /** Where the sun rests while nobody reads a day. */
  sun?: Place;
  alive?: boolean;
  /** Leaves every figure to the page; only the dots stay on the land. */
  bare?: boolean;
  /** Told which day is being read, so a headline can follow it. */
  onRead?: (day: number | null) => void;
  /** Told the day under the sun, frame by frame, while it walks to today. */
  onWalk?: (day: number) => void;
  /** The page's own marks on the land, and the series they have to fit in. */
  overlay?: (view: RidgeView) => ReactNode;
  within?: number[][];
  /** What stands in the sky. */
  children?: ReactNode;
  className?: string;
}

const WIDE: Plot = { today: 0.82, top: 0.56, floor: 0.2 };
/** Height of the strip of dates, `h-11`. */
const DATES = 44;
/** Sky between the highest peak and whatever stands above it, in pixels. */
const CLEAR = 28;
/** What is written under the land stays this far from the picture's edges. */
const RIM = 12;
const NOTHING_ELSE: number[][] = [];
const NO_FAR: FarSeries[] = [];

/**
 * The chart as a place: two histories of the same money are the two nearest
 * ridges, and the ground showing between them is the gap. The land stops at
 * today and stands on the dates. Any day can be read by pointer, touch or
 * arrow keys; the sun goes and stands over it, and the light follows.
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
  plot: wanted = WIDE,
  exact,
  sun: rest,
  alive,
  bare = false,
  onRead,
  onWalk,
  overlay,
  within = NOTHING_ELSE,
  children,
  className,
}: RidgeChartProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const reading = useRef(false);
  const read = (day: number | null) => {
    reading.current = day !== null;
    setPicked(day);
    onRead?.(day);
  };
  const last = dates.length - 1;
  const ready = last > 0;

  const stageRef = useRef<HTMLDivElement>(null);
  const [{ wide, tall }, setSize] = useState({ wide: 1100, tall: 480 });
  // Before the first paint: a picture that grows with its text has no size to guess.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const measure = () => {
      const [width, height] = [stage.clientWidth || 1100, stage.clientHeight || 480];
      setSize((now) =>
        now.wide === width && now.tall === height ? now : { wide: width, tall: height }
      );
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(stage);
    return () => watch.disconnect();
  }, []);

  const [land, edge] = [exact?.land, exact?.edge];
  const lift = land ? land / tall : 1;
  const plot = useMemo<Plot>(
    () => ({
      today: edge === undefined ? wanted.today : 1 - edge / wide,
      top: wanted.top * lift,
      floor: wanted.floor * lift,
    }),
    [edge, lift, wanted, wide]
  );
  const sun: Place | undefined = rest && [rest[0], rest[1] * lift];
  const { today } = plot;

  // The end labels wait for the sun to get there.
  const reduced = usePrefersReducedMotion();
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(() => setArrived(true), reduced ? 0 : SWEEP_MS - 500);
    return () => window.clearTimeout(timer);
  }, [ready, reduced]);

  const gutter = wide < 640 ? 16 : 32;
  const heightOf = useMemo(
    () => heightScale(b ? [a, b, ...within] : [a, ...within], plot),
    [a, b, plot, within]
  );

  const behind = useMemo(() => farLands(far ?? NO_FAR, plot), [far, plot]);
  const own = useMemo(
    () => (ready ? dataLands(a, b, plot, heightOf) : []),
    [a, b, heightOf, plot, ready]
  );
  const lands = useMemo<SceneLand[]>(() => [...behind, ...own], [behind, own]);

  const index = Math.min(picked ?? last, last);
  const xOf = (day: number) => (ready ? (day / last) * today * 100 : 0);
  const yOf = (value: number) => (1 - heightOf(value)) * 100;
  const x = xOf(index);
  // With text in the sky the sun sinks behind the highest peaks instead of
  // climbing into it.
  const radius = sunRadius(wide, tall);
  const over = useMemo(
    () => ({
      lift: SUN_LIFT * lift,
      most: land ? (land + CLEAR - radius) / tall : 1,
    }),
    [land, lift, radius, tall]
  );
  const sunAt: Place | null =
    picked === null || !ready
      ? null
      : [
          x / 100,
          Math.min(over.most, heightOf(b ? Math.max(a[index], b[index]) : a[index]) + over.lift),
        ];

  const pick = (clientX: number, stage: HTMLElement) => {
    const rect = stage.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    read(Math.round(Math.min(1, Math.max(0, ratio)) * last));
  };

  // A mouse reads at once. A finger may only be scrolling past, so it reads
  // after it moved sideways or rested for a moment.
  const finger = useRef<{ x: number; y: number; timer: number; reads: boolean } | null>(null);
  useEffect(() => () => window.clearTimeout(finger.current?.timer), []);
  const down = ({ clientX, clientY, currentTarget, pointerType }: PointerEvent<HTMLDivElement>) => {
    if (pointerType !== 'touch') {
      pick(clientX, currentTarget);
      return;
    }
    window.clearTimeout(finger.current?.timer);
    const held = { x: clientX, y: clientY, reads: false, timer: 0 };
    held.timer = window.setTimeout(() => {
      held.reads = true;
      pick(held.x, currentTarget);
    }, REST_TO_READ_MS);
    finger.current = held;
  };
  const move = ({ clientX, clientY, currentTarget, pointerType }: PointerEvent<HTMLDivElement>) => {
    const held = finger.current;
    if (pointerType === 'touch') {
      if (!held) return;
      if (!held.reads) {
        const [dx, dy] = [Math.abs(clientX - held.x), Math.abs(clientY - held.y)];
        if (Math.max(dx, dy) < 8) return;
        window.clearTimeout(held.timer);
        if (dy > dx) {
          finger.current = null;
          return;
        }
        held.reads = true;
      }
    }
    pick(clientX, currentTarget);
  };
  const letGo = () => {
    window.clearTimeout(finger.current?.timer);
    finger.current = null;
    read(null);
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
    read(Math.min(last, Math.max(0, next)));
  };

  const dateTicks = useMemo(() => {
    if (!ready) return [];
    const format = dateTickFormatter(dates[0], dates[last]);
    const fresh = Date.now() - new Date(dates[last]).getTime() < FRESH_DAYS * 86_400_000;
    const seen = new Set<string>();
    return DATE_STOPS.map((stop) => ({
      stop,
      text:
        stop === 0
          ? startFormat.format(new Date(dates[0]))
          : stop === 1 && fresh
            ? 'Bugün'
            : format(dates[Math.round(stop * last)]),
    }))
      .reverse()
      .filter(({ text }) => !seen.has(text) && seen.add(text));
  }, [dates, last, ready]);

  const room = picked !== null ? FIGURE : noteA ? LABEL_NOTE : LABEL;
  const [topA, topB] =
    ready && b
      ? spreadLabels(yOf(a[index]), yOf(b[index]), (room / tall) * 100)
      : ready
        ? [yOf(a[index]), 0]
        : [0, 0];
  const turned = x > TURN * 100;
  /** Centres a date under its day, without letting it leave the picture. */
  const under = (at: number) =>
    `translateX(clamp(${gutter}px, calc(${at}px - 50%), calc(${wide - RIM}px - 100%)))`;

  const summary = !ready
    ? ''
    : masked
      ? formatLongDate(dates[index])
      : `${formatLongDate(dates[index])}, ${nameA} ${formatCurrency(a[index])}` +
        (b ? `, ${nameB} ${formatCurrency(b[index])}` : '');

  return (
    <div className={cn('relative isolate', className)}>
      <div ref={stageRef} className="scene absolute inset-x-0 bottom-11 top-0 overflow-hidden">
        <RidgeScene
          lands={lands}
          today={today}
          sun={sun}
          sunAt={sunAt}
          alive={alive}
          sweep
          over={over}
          onWalk={onWalk && ((reached) => !reading.current && onWalk(Math.round(reached * last)))}
        />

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
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={(event) => event.pointerType === 'touch' && letGo()}
              onPointerCancel={letGo}
              onPointerLeave={letGo}
              onBlur={() => read(null)}
              className="absolute bottom-0 left-0 cursor-crosshair touch-pan-y select-none"
              style={{ width: `${today * 100}%`, height: `${(plot.top + 0.04) * 100}%` }}
            />

            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {picked === null ? (
                !bare && (
                  <div
                    className={cn(
                      'transition-opacity duration-500',
                      arrived ? 'opacity-100' : 'opacity-0'
                    )}
                  >
                    {b && (
                      <End
                        x={today}
                        label={topB}
                        name={nameB}
                        value={b[last]}
                        masked={masked}
                        note={noteB}
                      />
                    )}
                    <End
                      x={today}
                      label={topA}
                      name={nameA}
                      value={a[last]}
                      masked={masked}
                      note={noteA}
                    />
                  </div>
                )
              ) : (
                <>
                  <span
                    className="absolute bottom-0 w-px bg-background"
                    style={{
                      left: `${x}%`,
                      top: `${Math.min(yOf(a[index]), b ? yOf(b[index]) : 100)}%`,
                    }}
                  />
                  {!bare && !masked && (
                    <>
                      {b && <Figure x={x} y={topB} name={nameB} value={b[index]} turned={turned} />}
                      <Figure x={x} y={topA} name={nameA} value={a[index]} turned={turned} />
                    </>
                  )}
                </>
              )}
              <div
                className={cn(
                  'transition-opacity duration-500',
                  arrived ? 'opacity-100' : 'opacity-0'
                )}
              >
                {b && <Dot x={x} y={yOf(b[index])} className="bg-line-b" />}
                <Dot x={x} y={yOf(a[index])} className="bg-line-a" />
              </div>
            </div>
            {overlay?.({ day: index, reading: picked !== null, xOf, yOf, tall, arrived })}
          </>
        )}
      </div>

      {/* The dates are the ground the land stands on. */}
      {ready && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-11 text-xs text-muted-foreground"
        >
          {dateTicks.map(({ stop, text }) => (
            <span
              key={stop}
              className={cn(
                'absolute left-0 top-3 whitespace-nowrap transition-opacity duration-200',
                picked !== null && 'opacity-0',
                stop === 1 && 'font-medium text-foreground',
                (stop === 0.25 || stop === 0.75) && 'max-lg:hidden'
              )}
              style={{ transform: under(stop * today * wide) }}
            >
              {text}
            </span>
          ))}
          {picked !== null && (
            <span
              className="absolute left-0 top-2 whitespace-nowrap rounded-full bg-foreground px-3 py-1 font-medium text-background"
              style={{ transform: under((x / 100) * wide) }}
            >
              {formatLongDate(dates[index])}
            </span>
          )}
        </div>
      )}

      {children}
      {land && <div aria-hidden="true" style={{ height: land + CLEAR + DATES }} />}
    </div>
  );
}

/** What one side was worth on the day being read, beside its dot. */
function Figure({
  x,
  y,
  name,
  value,
  turned,
}: {
  x: number;
  y: number;
  name: string;
  value: number;
  turned: boolean;
}) {
  return (
    <span
      className={cn(
        'absolute flex -translate-y-1/2 items-baseline gap-2 whitespace-nowrap rounded-xl bg-background px-3 py-1.5 text-sm',
        turned ? 'mr-4' : 'ml-4'
      )}
      style={{ top: `${y}%`, ...(turned ? { right: `${100 - x}%` } : { left: `${x}%` }) }}
    >
      {name}
      <span className="font-semibold" data-numeric="">
        {formatWholeLira(value)}
      </span>
    </span>
  );
}

/** Where a line stops today, with its name and what it is worth. */
function End({
  x,
  label,
  name,
  value,
  masked,
  note,
}: {
  x: number;
  label: number;
  name: string;
  value: number;
  masked: boolean;
  note?: ReactNode;
}) {
  return (
    <span
      className="absolute ml-2.5 -translate-y-1/2 rounded-xl bg-background px-2.5 py-1.5 text-xs leading-tight transition-[top] duration-1000 ease-in-out sm:ml-4 sm:px-3 sm:py-2 sm:text-sm"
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
