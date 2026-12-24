import { useMemo } from 'react';
import { gapPaths } from '@/lib/gap';
import { extentOf, linePath, toPoints } from '@/lib/spark';
import { cn } from '@/lib/utils';

const WIDTH = 100;
const HEIGHT = 32;

interface SparklineProps {
  values?: number[];
  className?: string;
}

/**
 * A month of closes as one line. Plain SVG: a table of forty of these costs
 * less than one Recharts instance. Grey on purpose: the change beside it already
 * carries the green or red. The box keeps its size while the closes
 * load, so rows never jump.
 */
export function Sparkline({ values, className }: SparklineProps) {
  const line = useMemo(() => {
    if (!values || values.length < 2) return null;
    const points = toPoints(values, { width: WIDTH, height: HEIGHT, pad: 3 });
    return linePath(points);
  }, [values]);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      // The wipe runs on the svg, which has a CSS box; a <g> measures its
      // own stroke and clips itself to a sliver.
      className={cn(
        'h-8 w-24 shrink-0 overflow-visible',
        'text-muted-foreground',
        line && 'spark-in',
        className
      )}
    >
      {line && (
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}

/**
 * Two values of the same money on one scale, the ground between them
 * tinted with the colour of whichever was ahead. The small sibling of `RidgeChart`.
 */
export function DuelLine({
  valuesA,
  valuesB,
  className,
}: {
  valuesA: number[];
  valuesB: number[];
  className?: string;
}) {
  const paths = useMemo(() => {
    const extent = extentOf(valuesA, valuesB);
    const box = { width: 200, height: 80, pad: 3 };
    const a = toPoints(valuesA, box, extent);
    const b = toPoints(valuesB, box, extent);
    return { a: linePath(a), b: linePath(b), gap: gapPaths(a, b) };
  }, [valuesA, valuesB]);

  return (
    <svg
      viewBox="0 0 200 80"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('spark-in w-full overflow-visible', className)}
    >
      <path d={paths.gap.a} className="fill-gap-a" />
      <path d={paths.gap.b} className="fill-gap-b" />
      {(
        [
          [paths.b, 'stroke-line-b'],
          [paths.a, 'stroke-line-a'],
        ] as const
      ).map(([line, tone]) => (
        <path
          key={tone}
          d={line}
          fill="none"
          className={tone}
          strokeWidth="1.75"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
