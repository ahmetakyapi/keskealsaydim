import { extentOf, linePath, toPoints } from '@/lib/spark';
import { cn } from '@/lib/utils';

const BOX = { width: 300, height: 96, pad: 6 };

/** A month of closes with the price an alert is waiting for drawn across it. */
export function TargetChart({
  values,
  price,
  target,
  className,
}: {
  values?: number[];
  price: number;
  target: number;
  className?: string;
}) {
  const series = values && values.length > 1 ? [...values.slice(0, -1), price] : [price, price];
  const extent = extentOf(series, [target]);
  const span = extent.max - extent.min || 1;
  const y = BOX.pad + (1 - (target - extent.min) / span) * (BOX.height - BOX.pad * 2);
  const lastY = BOX.pad + (1 - (price - extent.min) / span) * (BOX.height - BOX.pad * 2);

  return (
    <div className={cn('relative h-24', className)} aria-hidden="true">
      <svg
        viewBox={`0 0 ${BOX.width} ${BOX.height}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <line
          x1="0"
          x2={BOX.width}
          y1={y}
          y2={y}
          className="stroke-primary"
          strokeWidth="1.5"
          strokeDasharray="5 5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={linePath(toPoints(series, BOX, extent))}
          fill="none"
          className="stroke-muted-foreground"
          strokeWidth="2"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute right-0 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-card bg-foreground"
        style={{ top: `${(lastY / BOX.height) * 100}%` }}
      />
    </div>
  );
}
