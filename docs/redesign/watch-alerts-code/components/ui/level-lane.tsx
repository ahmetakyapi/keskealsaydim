import { useId } from 'react';
import { Bell } from 'lucide-react';
import type { LanePoint } from '@/lib/level';
import { cn } from '@/lib/utils';

interface LevelLaneProps {
  points: LanePoint[];
  /** From `lanePaths`; memoised by the caller, they do not change with the day. */
  paths: { line: string; floor: string; ceiling: string };
  width: number;
  height: number;
  /** Height of the level in the lane; null draws the history alone. */
  level: number | null;
  /** Where the level begins: the chosen day itself, a weekend included. */
  from: number;
  /** A ring for the day you began, a bell for an alarm that rang. */
  mark?: 'ring' | 'bell';
  /** Place in the list, for the entrance. */
  order?: number;
  className?: string;
}

/**
 * One line against one level. What lies above the level since that day is gold,
 * what lies below it is grey. The line is drawn twice inside two clip boxes, so
 * nothing has to be cut where it crosses.
 */
export function LevelLane({
  points,
  paths,
  width,
  height,
  level: exact,
  from,
  mark = 'ring',
  order = 0,
  className,
}: LevelLaneProps) {
  const id = useId().replace(/:/g, '');
  const last = points[points.length - 1];
  const known = exact !== null;
  // On the half pixel, so the hairline is one crisp row.
  const level = known ? Math.round(exact - 0.5) + 0.5 : height;
  const up = known && last.y < level;
  const rest = Math.max(0, width - from) + 4;
  const clip = (name: string) => `url(#${id}-${name})`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={cn('lane-in block overflow-visible', className)}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <clipPath id={`${id}-past`}>
          <rect x={-4} y={-4} width={(known ? from : width) + 4} height={height + 8} />
        </clipPath>
        <clipPath id={`${id}-up`}>
          <rect x={from} y={-4} width={rest} height={level + 4} />
        </clipPath>
        <clipPath id={`${id}-down`}>
          <rect x={from} y={level} width={rest} height={Math.max(0, height - level) + 4} />
        </clipPath>
      </defs>

      <path
        d={paths.line}
        clipPath={clip('past')}
        className="stroke-muted-foreground/50"
        strokeWidth={1.6}
      />
      {known && (
        <>
          <g
            className="level-grow"
            style={{
              transformOrigin: `0 ${level}px`,
              animationDelay: `${500 + Math.min(order, 8) * 40}ms`,
            }}
          >
            <path d={paths.floor} clipPath={clip('up')} className="fill-wish" />
            <path d={paths.ceiling} clipPath={clip('down')} className="fill-muted" />
          </g>
          <path d={`M${from} ${level}H${width}`} className="stroke-foreground/30" strokeWidth={1} />
          <path d={paths.line} clipPath={clip('up')} className="stroke-line-b" strokeWidth={2.2} />
          <path
            d={paths.line}
            clipPath={clip('down')}
            className="stroke-foreground"
            strokeWidth={2.2}
          />
        </>
      )}

      {known && mark === 'ring' && (
        <circle
          cx={from}
          cy={level}
          r={3.6}
          className="fill-card stroke-foreground"
          strokeWidth={1.9}
        />
      )}
      {known && mark === 'bell' && width - from >= 14 && (
        <>
          <circle cx={from} cy={level} r={12} className="fill-background" />
          <circle cx={from} cy={level} r={9} className="fill-wish stroke-line-b" strokeWidth={2} />
          <Bell
            size={11}
            x={from - 5.5}
            y={level - 5.5}
            strokeWidth={2.4}
            className="text-on-wish"
          />
        </>
      )}
      <circle
        cx={last.x}
        cy={last.y}
        r={5}
        strokeWidth={2}
        className={cn(
          mark === 'bell' ? 'stroke-background' : 'stroke-card',
          up ? 'fill-line-b' : known ? 'fill-foreground' : 'fill-muted-foreground'
        )}
      />
    </svg>
  );
}
