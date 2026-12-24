import { useId, useMemo } from 'react';
import { areaPath, extentOf, linePath, toPoints } from '@/lib/spark';
import { cn, directionOf } from '@/lib/utils';

const WIDTH = 100;
const HEIGHT = 32;

const TONE = {
  up: 'text-success',
  down: 'text-danger',
  flat: 'text-muted-foreground',
} as const;

interface SparklineProps {
  values?: number[];
  className?: string;
  /** Defaults to the direction across the drawn period. */
  tone?: keyof typeof TONE | 'brand';
  /** Off for rows that are too short for a fill to read. */
  area?: boolean;
}

/**
 * A month of closes as one line. Plain SVG: a table of forty of these costs
 * less than one Recharts instance. The box keeps its size while the closes
 * load, so rows never jump.
 */
export function Sparkline({ values, className, tone, area = true }: SparklineProps) {
  const gradientId = useId();
  const paths = useMemo(() => {
    if (!values || values.length < 2) return null;
    const points = toPoints(values, { width: WIDTH, height: HEIGHT, pad: 3 });
    return { line: linePath(points), area: areaPath(points, HEIGHT) };
  }, [values]);

  const direction =
    values && values.length > 1 ? directionOf(values[values.length - 1] - values[0]) : 'flat';
  const colour = tone === 'brand' ? 'text-primary' : TONE[tone ?? direction];

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      // The wipe runs on the svg, which has a CSS box; a <g> measures its
      // own stroke and clips itself to a sliver.
      className={cn('h-8 w-24 shrink-0 overflow-visible', paths && 'spark-in', colour, className)}
    >
      {paths && (
        <>
          {area && (
            <>
              <defs>
                <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={paths.area} fill={`url(#${gradientId})`} />
            </>
          )}
          <path
            d={paths.line}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}
    </svg>
  );
}

/** Two values of the same money on one scale: the loser recedes. */
export function DuelLine({
  valuesA,
  valuesB,
  className,
}: {
  valuesA: number[];
  valuesB: number[];
  className?: string;
}) {
  const gradientId = useId();
  const paths = useMemo(() => {
    const extent = extentOf(valuesA, valuesB);
    const box = { width: 200, height: 80, pad: 4 };
    const a = toPoints(valuesA, box, extent);
    const b = toPoints(valuesB, box, extent);
    return { a: linePath(a), b: linePath(b), fill: areaPath(b, 80) };
  }, [valuesA, valuesB]);

  return (
    <svg
      viewBox="0 0 200 80"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('spark-in w-full overflow-visible', className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" className="[stop-color:hsl(var(--secondary)/0.28)]" />
          <stop offset="100%" className="[stop-color:hsl(var(--secondary)/0)]" />
        </linearGradient>
      </defs>
      <path d={paths.fill} fill={`url(#${gradientId})`} />
      <path
        d={paths.a}
        fill="none"
        className="stroke-primary"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={paths.b}
        fill="none"
        className="stroke-secondary"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
