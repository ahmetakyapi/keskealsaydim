import { useId, useMemo } from 'react';
import { Bell } from 'lucide-react';
import { alarmFrame, distanceToTarget, extremeOf, gapFigure } from '@/lib/alerts';
import { formatPercentValue } from '@/lib/format';
import { daysBetween, lanePaths, timeShare, type DayPrice } from '@/lib/level';
import { rulerLabels } from '@/lib/ruler';
import { cn } from '@/lib/utils';
import type { AlertDirection } from '@/types';

interface AlarmPictureProps {
  /** A year of closes in the share's own currency, today's live price last. */
  series: DayPrice[];
  target: number;
  direction: AlertDirection;
  today: string;
  /** The day the alarm was set. Left out in the form, where the shelf is whole. */
  created?: string;
  /** The day the price got there while nobody was looking. */
  missed?: ReturnType<typeof extremeOf>;
  width: number;
  height: number;
  paused?: boolean;
  /** Spare range above and below; the form asks for some to drag into. */
  room?: number;
  /** The target the scale is fitted to; the form holds it still during a drag. */
  fit?: number;
  /** Leaves the end of the shelf empty: the form puts its handle there. */
  bare?: boolean;
}

/** The one alarm that is open: how far it is, as a distance you can see. */
export function AlarmPicture({
  series,
  target,
  direction,
  today,
  created,
  missed = null,
  width,
  height,
  paused = false,
  room = 0,
  fit = target,
  bare = false,
}: AlarmPictureProps) {
  const id = useId().replace(/:/g, '');
  const above = direction === 'ABOVE';
  const small = width < 420;
  const price = series[series.length - 1].price;

  const frame = useMemo(
    () => alarmFrame({ width, height, prices: series.map((day) => day.price), fit, room }),
    [width, height, series, fit, room]
  );
  const xOf = (day: string) => timeShare(daysBetween(day, today), 365) * frame.now;
  const paths = lanePaths(
    series.map((day) => ({ x: xOf(day.day), y: frame.y(day.price) })),
    frame.floor
  );
  const line = Math.round(frame.y(target));
  const nowY = frame.y(price);
  const from = created ? Math.min(xOf(created), frame.now) : 0;
  const end = width - 16;
  const side = above ? -1 : 1;

  const move = distanceToTarget(price, target, direction);
  const figure = move ? formatPercentValue(Math.abs(move.movePercent), 1) : '';
  const long = figure.length >= 6;
  // One size down when the figure has three digits.
  const size = small ? (long ? 21 : 26) : long ? 32 : 40;
  const place = gapFigure(nowY, line, size);
  const bracket = frame.now + (small ? 18 : 26);
  const text = (place.bracket ? bracket : frame.now + 4) + 14;
  const tip = line - side * 7;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={cn('block overflow-visible', paused && 'opacity-50')}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <clipPath id={`${id}-beyond`}>
          <rect
            x={0}
            y={above ? 0 : line}
            width={frame.now}
            height={above ? line : Math.max(0, frame.floor - line)}
          />
        </clipPath>
      </defs>

      <path d={paths.floor} className="fill-muted" />
      {/* The days it was already past the target. */}
      <path
        d={above ? paths.floor : paths.ceiling}
        clipPath={`url(#${id}-beyond)`}
        className="fill-wish"
      />

      {/* The shelf: a ledge on the side the price has to reach. */}
      {from > 0 && (
        <path
          d={`M0 ${line}H${from}`}
          className="stroke-line-b"
          strokeWidth={1.3}
          strokeDasharray="4 5"
        />
      )}
      <rect
        x={from}
        y={above ? line - 8 : line}
        width={end - from}
        height={8}
        className={paused ? 'fill-muted' : 'fill-wish'}
      />
      <path
        d={`M${from} ${line}H${end}`}
        className={paused ? 'stroke-muted-foreground' : 'stroke-line-b'}
        strokeWidth={2.2}
      />

      <path d={paths.line} className="lane-in stroke-foreground" strokeWidth={2.2} />
      {created && (
        <circle cx={from} cy={line} r={4} className="fill-card stroke-line-b" strokeWidth={2} />
      )}
      {missed && (
        <circle
          cx={xOf(missed.day)}
          cy={frame.y(missed.price)}
          r={5}
          className="fill-wish stroke-card"
          strokeWidth={2}
        />
      )}
      <circle
        cx={frame.now}
        cy={nowY}
        r={7.5}
        className="fill-foreground stroke-card"
        strokeWidth={3}
      />

      {move && !move.reached && (
        <>
          {place.bracket && (
            <path
              d={`M${bracket} ${nowY}V${tip}M${bracket - 5} ${nowY}h10M${bracket - 4.5} ${tip - side * 5}L${bracket} ${tip}l4.5 ${-side * 5}`}
              className="stroke-foreground"
              strokeWidth={1.6}
            />
          )}
          <text
            x={text}
            y={place.top + size * 0.86}
            fontSize={size}
            data-numeric=""
            className="fill-foreground font-semibold"
          >
            {figure}
          </text>
          <text x={text + 1} y={place.top + size + 18} className="fill-muted-foreground text-sm">
            {move.movePercent > 0 ? 'yükselmeli' : 'düşmeli'}
          </text>
        </>
      )}

      {!bare && (
        <>
          <circle cx={end} cy={line} r={15.5} className="fill-card" />
          <circle
            cx={end}
            cy={line}
            r={13}
            strokeWidth={2}
            className={paused ? 'fill-card stroke-muted-foreground' : 'fill-wish stroke-line-b'}
          />
          <Bell
            size={16}
            x={end - 8}
            y={line - 8}
            className={paused ? 'text-muted-foreground' : 'text-on-wish'}
          />
        </>
      )}

      {rulerLabels(frame.now, 365, { gap: 14, openRight: true }).map((stop) => (
        <text
          key={stop.label}
          x={stop.x}
          y={height - 6}
          textAnchor={stop.anchor}
          className="fill-muted-foreground text-xs"
        >
          {stop.label}
        </text>
      ))}
    </svg>
  );
}
