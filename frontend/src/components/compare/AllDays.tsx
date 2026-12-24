import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowUp } from 'lucide-react';
import { Weave } from '@/components/scene/Weave';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn, formatLongDate, formatWholeLira } from '@/lib/utils';
import { moneyBetween, pickDays, ratioOf, rightOf100, sideOf } from '@/lib/windows';
import { gapOf, type Voice } from '@/lib/wish';
import type { CompareSeriesPoint } from '@/types';

/** Half of a handle, so that both stay inside the card at the ends. */
const PAD = 12;
/** How far around a handle one can take it: half of its 44 px. */
const REACH = 22;

interface AllDaysProps {
  series: CompareSeriesPoint[];
  nameA: string;
  nameB: string;
  /** What goes in on the buying day. */
  amount: number;
  voice?: Voice;
  /** Runs the comparison again for the days someone chose. */
  onPick?: (from: string, to: string) => void;
}

/**
 * "Keşkeniz %59 Haklı": the same question asked for every buying and every
 * selling day of the period. The two handles are those two days; between them
 * lies the window they enclose, and its own answer stands beside the pattern.
 */
export function AllDays({ series, nameA, nameB, amount, voice = 'you', onPick }: AllDaysProps) {
  const [dates, a, b] = useMemo(
    () => [
      series.map((point) => point.date),
      series.map((point) => point.valueA),
      series.map((point) => point.valueB),
    ],
    [series]
  );
  const roomy = useMediaQuery('(min-width: 640px)');
  const days = useMemo(() => pickDays(dates.length, roomy ? 52 : 36), [dates.length, roomy]);
  const knots = useMemo(() => {
    const at = (values: number[]) => days.map((day) => values[day]);
    return {
      dates: days.map((day) => dates[day]),
      a: at(a),
      b: at(b),
      ratio: ratioOf(at(a), at(b)),
    };
  }, [a, b, dates, days]);
  /** Counted for the side that won the asked question. */
  const [won, right] = useMemo(() => {
    const side = gapOf(a[a.length - 1], b[b.length - 1]) < 0 ? 'a' : 'b';
    return [side, sideOf(rightOf100(ratioOf(a, b)), side)] as const;
  }, [a, b]);
  const [winner, other] = won === 'b' ? [nameB, nameA] : [nameA, nameB];
  const claim =
    won === 'b'
      ? voice === 'me'
        ? 'Keşkem'
        : 'Keşkeniz'
      : voice === 'me'
        ? 'Seçimim'
        : 'Seçiminiz';

  const last = days.length - 1;
  /** Null is the whole period, so new data never starts inside an old window. */
  const [picked, setPicked] = useState<[number, number] | null>(null);
  useEffect(() => setPicked(null), [knots]);
  const [buy, sell] = picked && picked[1] <= last ? picked : [0, last];
  const whole = buy === 0 && sell === last;

  const [gotA, gotB] = [knots.a, knots.b].map((values) => moneyBetween(values, buy, sell, amount));
  const lead = Math.round(gotB - gotA);
  const ahead = lead >= 0 ? nameB : nameA;
  const result =
    lead === 0 ? 'İkisi de aynı' : `${ahead} ${formatWholeLira(Math.abs(lead))} daha fazla`;

  const stageRef = useRef<HTMLDivElement>(null);
  const dragging = useRef<0 | 1 | null>(null);
  const tap = useRef<{ x: number; y: number } | null>(null);
  const move = (which: 0 | 1, to: number) =>
    setPicked((now) => {
      const [from, until] = now ?? [0, last];
      return which === 0
        ? [Math.min(until - 1, Math.max(0, to)), until]
        : [from, Math.max(from + 1, Math.min(last, to))];
    });

  const dayAt = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const ratio = (clientX - rect.left - PAD) / (rect.width - 2 * PAD);
    return Math.round(Math.min(1, Math.max(0, ratio)) * last);
  };

  const handleAt = (event: PointerEvent<HTMLDivElement>): 0 | 1 | null => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.bottom - event.clientY > REACH) return null;
    const at = (day: number) => rect.left + PAD + ((rect.width - 2 * PAD) * day) / last;
    const [first, second] = [buy, sell].map((day) => Math.abs(event.clientX - at(day)));
    if (Math.min(first, second) > REACH) return null;
    return first <= second ? 0 : 1;
  };
  const choose = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const day = dayAt(event.clientX);
    const height = (rect.bottom - event.clientY) / rect.height;
    // Beside the mountain there is only card.
    if (height > 1 - Math.abs((2 * day) / last - 1) + 0.04) return;
    const half = Math.min(day, last - day, Math.max(1, Math.round((height * last) / 2)));
    if (half >= 1) setPicked(2 * half >= last - 1 ? null : [day - half, day + half]);
  };
  // A mouse picks at once. A finger may only be scrolling past, so it picks
  // when it lifts where it came down.
  const press = (event: PointerEvent<HTMLDivElement>) => {
    dragging.current = handleAt(event);
    if (dragging.current !== null) event.currentTarget.setPointerCapture(event.pointerId);
    else if (event.pointerType === 'mouse') choose(event);
    else tap.current = { x: event.clientX, y: event.clientY };
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current !== null) move(dragging.current, dayAt(event.clientX));
  };
  const letGo = () => {
    dragging.current = null;
    tap.current = null;
  };
  const release = (event: PointerEvent<HTMLDivElement>) => {
    const from = tap.current;
    letGo();
    if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) < 8) choose(event);
  };
  const step = (which: 0 | 1) => (event: KeyboardEvent) => {
    const now = which === 0 ? buy : sell;
    const next = {
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      PageDown: now - 5,
      PageUp: now + 5,
      Home: which === 0 ? 0 : buy + 1,
      End: which === 0 ? sell - 1 : last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    move(which, next);
  };

  const xOf = (day: number) => `calc(${PAD}px + (100% - ${2 * PAD}px) * ${day / last})`;
  const until = (day: number) =>
    day === last && Date.now() - new Date(dates[dates.length - 1]).getTime() < 5 * 86_400_000
      ? 'Bugün'
      : formatLongDate(knots.dates[day]);

  return (
    <section
      aria-label="Bütün günler"
      className="grid gap-x-10 gap-y-6 rounded-3xl border border-border bg-card p-5 sm:p-8 xl:grid-cols-[17rem_1fr]"
    >
      <div className="flex flex-col">
        <h2 className="display text-[1.75rem] leading-tight sm:text-[2.125rem]">
          {claim} <span className="whitespace-nowrap">%{right} Haklı</span>
        </h2>
        <p className="mt-3 max-w-[60ch] text-sm text-muted-foreground">
          Bu dönemin bütün alış ve satış günlerini denedik:{' '}
          {right === 100 ? 'hepsinde' : `100 denemeden ${right} tanesinde`} {winner} daha çok
          kazandırdı.{right < 50 && ` Başka günlerde çoğunlukla ${other} öndeydi.`}
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {(
            [
              [nameB, 'bg-line-b'],
              [nameA, 'bg-line-a'],
            ] as const
          ).map(([name, tone]) => (
            <li key={tone} className="flex items-center gap-2">
              <span className={cn('h-2.5 w-2.5 rounded-full', tone)} aria-hidden="true" />
              {name} önde
            </li>
          ))}
        </ul>

        <div className="mt-6 min-h-[3.75rem] xl:mt-auto xl:pt-6">
          {whole ? (
            <p className="text-sm text-muted-foreground xl:max-w-[24ch]">
              Uçları kaydırın, başka günleri deneyin.
            </p>
          ) : (
            <>
              <p className="text-lg font-semibold" data-numeric="">
                {result}
              </p>
              <p className="flex flex-wrap gap-x-5 text-sm">
                {onPick && (
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center gap-1.5 font-medium underline-offset-4 hover:underline"
                    onClick={() => onPick(knots.dates[buy], knots.dates[sell])}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    Bu Günlerle Karşılaştır
                  </button>
                )}
                <button
                  type="button"
                  className="min-h-11 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setPicked(null)}
                >
                  Bütün Dönem
                </button>
              </p>
            </>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <div
          ref={stageRef}
          className="relative aspect-[1.9] w-full touch-pan-y select-none md:aspect-[2.3] xl:aspect-auto xl:h-[20.5rem]"
          onPointerDown={press}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={letGo}
        >
          <Weave
            ratio={knots.ratio}
            picked={whole ? null : [buy, sell]}
            pad={PAD}
            animate
            className="absolute inset-0 h-full w-full"
          />
          <span
            className="pointer-events-none absolute bottom-0 h-px bg-foreground/50"
            style={{ left: PAD, right: PAD }}
            aria-hidden="true"
          />
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-card',
              lead >= 0 ? 'bg-line-b' : 'bg-line-a'
            )}
            style={{
              left: xOf((buy + sell) / 2),
              top: `calc(10px + (100% - 10px) * ${1 - (sell - buy) / last})`,
            }}
          />
          {([0, 1] as const).map((which) => {
            const day = which === 0 ? buy : sell;
            return (
              <span
                key={which}
                role="slider"
                tabIndex={0}
                aria-label={which === 0 ? 'Alış Günü' : 'Satış Günü'}
                aria-valuemin={which === 0 ? 0 : buy + 1}
                aria-valuemax={which === 0 ? sell - 1 : last}
                aria-valuenow={day}
                aria-valuetext={`${formatLongDate(knots.dates[day])}. ${result}`}
                onKeyDown={step(which)}
                className="group absolute bottom-0 flex h-11 w-11 -translate-x-1/2 translate-y-1/2 cursor-ew-resize items-center justify-center focus-visible:ring-0 focus-visible:ring-offset-0"
                style={{ left: xOf(day) }}
              >
                <span className="h-5 w-5 rounded-full border-2 border-foreground bg-card transition-transform group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-card" />
              </span>
            );
          })}
        </div>
        <div className="mt-5 flex justify-between gap-4 text-sm text-muted-foreground">
          <p>
            <span className="block text-xs">Alış</span>
            <span className="font-medium text-foreground">{until(buy)}</span>
          </p>
          <p className="text-right">
            <span className="block text-xs">Satış</span>
            <span className="font-medium text-foreground">{until(sell)}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
