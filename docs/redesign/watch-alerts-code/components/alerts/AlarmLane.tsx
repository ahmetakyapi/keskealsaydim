import { useMemo } from 'react';
import { alarmScale } from '@/lib/alerts';
import { daysBetween, lanePaths, timeShare, type DayPrice } from '@/lib/level';
import { cn } from '@/lib/utils';
import type { AlertDirection } from '@/types';

/** An alarm that is folded: its line, its shelf and the way between them. */
export function AlarmLane({
  series,
  target,
  direction,
  today,
  created,
  width,
  perLog = 130,
  paused = false,
  className,
}: {
  series: DayPrice[];
  target: number;
  direction: AlertDirection;
  today: string;
  created: string;
  width: number;
  /** Pixels per unit of ln(price); the same in every row of the page. */
  perLog?: number;
  paused?: boolean;
  className?: string;
}) {
  const above = direction === 'ABOVE';
  const now = Math.round(width * 0.72);
  const xOf = (day: string) => timeShare(daysBetween(day, today), 365) * now;

  const scale = useMemo(
    () =>
      alarmScale(
        series.map((day) => day.price),
        target,
        perLog
      ),
    [series, target, perLog]
  );
  const { height, low, high, broken } = scale;
  // A broken scale keeps 18px on the target's side for the gap it cuts out.
  const [top, bottom] = [6 + (broken && above ? 18 : 0), 6 + (broken && !above ? 18 : 0)];
  const spare = (height - top - bottom - Math.log(high / low) * scale.perLog) / 2;
  const y = (price: number) => top + spare + Math.log(high / price) * scale.perLog;

  const points = series.map((day) => ({ x: xOf(day.day), y: y(day.price) }));
  const paths = lanePaths(points, height);
  const last = points[points.length - 1];
  const line = Math.round(broken ? (above ? 6 : height - 6) : y(target));
  const from = Math.min(xOf(created), now);
  const way = now + 14;
  const middle = (last.y + line) / 2;
  const cut = Math.sign(line - last.y) * 4;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={cn('lane-in block overflow-visible', paused && 'opacity-50', className)}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {paused ? (
        <path
          d={`M${from} ${line}H${width - 4}`}
          className="stroke-muted-foreground"
          strokeWidth={1.8}
          strokeDasharray="4 5"
        />
      ) : (
        <>
          <rect
            x={from}
            y={above ? line - 5 : line}
            width={width - 4 - from}
            height={5}
            className="fill-wish"
          />
          <path d={`M${from} ${line}H${width - 4}`} className="stroke-line-b" strokeWidth={1.8} />
        </>
      )}
      <path d={paths.line} className="stroke-muted-foreground" strokeWidth={1.7} />
      {!paused &&
        (broken ? (
          <path
            d={`M${way} ${last.y}V${middle - cut}M${way} ${middle + cut}V${line}M${way - 4.5} ${middle - cut + 2}l9 -4M${way - 4.5} ${middle + cut + 2}l9 -4`}
            className="stroke-foreground/70"
            strokeWidth={1.3}
          />
        ) : (
          <path
            d={`M${way} ${last.y}V${line}`}
            className="stroke-foreground/70"
            strokeWidth={1.3}
          />
        ))}
      <circle cx={now} cy={last.y} r={5} className="fill-foreground stroke-card" strokeWidth={2} />
      <circle
        cx={width - 4}
        cy={line}
        r={4.5}
        strokeWidth={2}
        className={paused ? 'fill-card stroke-muted-foreground' : 'fill-wish stroke-line-b'}
      />
    </svg>
  );
}
