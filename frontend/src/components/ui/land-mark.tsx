import { useMemo } from 'react';
import { monthOutline, monthScale, type MonthScale } from '@/lib/month-scale';
import { linePath } from '@/lib/spark';
import { cn } from '@/lib/utils';

const BOX = { width: 56, height: 30, foot: 5, head: 1.5 };

interface LandMarkProps {
  /** Closes of the last month, oldest first. The space stays empty without them. */
  month?: number[] | null;
  /** The scale of the whole list, see `monthScale`. */
  scale?: MonthScale;
  /** Stands on a row that is lit, and is a step darker for it. */
  active?: boolean;
  className?: string;
}

/**
 * The last month as a small piece of land that stands on the row's hairline.
 * Neutral on purpose: the land says how it went, the number beside it how much.
 */
export function LandMark({ month, scale, active = false, className }: LandMarkProps) {
  const line = useMemo(
    () => linePath(monthOutline(month, scale ?? monthScale([month]), BOX)),
    [month, scale]
  );

  return (
    <svg
      viewBox={`0 0 ${BOX.width} ${BOX.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('h-[2.125rem] w-14 shrink-0 md:h-[1.875rem]', className)}
    >
      {line && (
        <>
          <path
            d={`${line}V${BOX.height}H0Z`}
            className={cn(
              'transition-[fill] duration-150',
              active ? 'fill-input' : 'fill-muted group-hover:fill-input'
            )}
          />
          <path
            d={line}
            fill="none"
            className="stroke-muted-foreground"
            strokeWidth="1.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}
    </svg>
  );
}
