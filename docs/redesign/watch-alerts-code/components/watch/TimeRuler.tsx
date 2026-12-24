import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { formatLongDate } from '@/lib/format';
import { dayBefore, daysAtShare, timeShare } from '@/lib/level';
import { rulerLabels } from '@/lib/ruler';
import { cn } from '@/lib/utils';

/** Months that carry a label get the tall tick. */
const TALL = [1, 3, 6, 12, 24];
const KEYS: Record<string, number> = {
  ArrowLeft: 1,
  ArrowDown: 1,
  ArrowRight: -1,
  ArrowUp: -1,
  PageDown: 30,
  PageUp: -30,
};
const BASE = 45;
const CHIP = 120;

interface TimeRulerProps {
  /** Width of the lanes underneath; 0 until it has been measured. */
  width: number;
  /** Days the ruler covers: 365 or 730. */
  span: number;
  today: string;
  /** Days ago, or null while every row counts from its own day. */
  value: number | null;
  onChange: (daysAgo: number | null) => void;
  /** The hand has let go, or a key was pressed. */
  onSettle: () => void;
}

/** One time axis for every row, and the handle that moves the day on it. */
export function TimeRuler({ width, span, today, value, onChange, onSettle }: TimeRulerProps) {
  const track = useRef<HTMLDivElement>(null);
  const x = (value === null ? 1 : timeShare(value, span)) * width;
  const day = value === null ? null : dayBefore(today, value);
  const chip = Math.min(Math.max(x, CHIP / 2), Math.max(CHIP / 2, width - CHIP / 2));
  const free = (from: number, to: number) =>
    day === null || to < chip - CHIP / 2 - 6 || from > chip + CHIP / 2 + 6;

  const pick = (event: PointerEvent) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const next = daysAtShare((event.clientX - box.left) / box.width, span);
    onChange(next === 0 ? null : next);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const from = value ?? 0;
    const next =
      event.key === 'Home' ? span : event.key === 'End' ? 0 : from + (KEYS[event.key] ?? NaN);
    if (Number.isNaN(next)) return;
    event.preventDefault();
    const kept = Math.min(span, Math.max(0, next));
    onChange(kept === 0 ? null : kept);
    onSettle();
  };

  return (
    <div
      ref={track}
      className="relative h-[60px] cursor-ew-resize touch-pan-y select-none"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event);
      }}
      onPointerUp={onSettle}
      onPointerCancel={onSettle}
    >
      <svg width={width} height={60} aria-hidden="true" className="block overflow-visible">
        <path d={`M0 ${BASE}H${width}`} className="stroke-foreground/20" strokeWidth={1.5} />
        {Array.from({ length: Math.round((span / 365) * 12) }, (_, index) => index + 1).map(
          (month) => (
            <path
              key={month}
              d={`M${timeShare((month * 365) / 12, span) * width} ${BASE}v${TALL.includes(month) ? -7 : -4}`}
              className="stroke-foreground/35"
              strokeWidth={1.5}
            />
          )
        )}
        {[1, 2, 3, 4, 5, 6].map((days) => (
          <path
            key={days}
            d={`M${timeShare(days, span) * width} ${BASE}v-3`}
            className="stroke-foreground/25"
          />
        ))}
        {rulerLabels(width, span).map(({ label, x: at, anchor }) => {
          const half = 24;
          const shown = free(
            at - (anchor === 'start' ? 0 : half),
            at + (anchor === 'end' ? 0 : half)
          );
          return (
            <text
              key={label}
              x={at}
              y={BASE - 14}
              textAnchor={anchor}
              className={cn(
                'fill-muted-foreground text-xs transition-opacity',
                !shown && 'opacity-0'
              )}
            >
              {label}
            </text>
          );
        })}
      </svg>

      {day !== null && (
        <span
          className="pointer-events-none absolute top-[13px] flex h-6 w-[120px] -translate-x-1/2 items-center justify-center rounded-lg bg-foreground text-xs font-medium text-background"
          style={{ left: chip }}
          data-numeric=""
        >
          {formatLongDate(day)}
        </span>
      )}
      <span
        role="slider"
        tabIndex={0}
        aria-label="Başlangıç günü"
        aria-valuemin={0}
        aria-valuemax={span}
        aria-valuenow={span - (value ?? 0)}
        aria-valuetext={
          day === null
            ? 'Her hisse kendi izlemeye alındığı günden'
            : `${formatLongDate(day)}, ${value} gün önce`
        }
        onKeyDown={onKeyDown}
        className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
        style={{ left: x, top: BASE }}
      >
        <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-foreground bg-card">
          <MoveHorizontal className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
        </span>
      </span>
    </div>
  );
}
