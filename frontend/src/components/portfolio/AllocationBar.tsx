import type { AllocationSlice } from '@/lib/portfolio';
import { formatPercentValue } from '@/lib/utils';

/**
 * Shares of a whole as one bar. A single hue in falling strength: the order
 * already says which is largest, so colour does not have to name anything.
 */
export function AllocationBar({
  slices,
  className,
}: {
  slices: AllocationSlice[];
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {slices.map((slice, index) => (
          <span
            key={slice.label}
            className="h-full min-w-1 origin-left bg-primary first:rounded-l-full last:rounded-r-full"
            style={{ width: `${slice.share}%`, opacity: strength(index) }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
        {slices.map((slice, index) => (
          <li key={slice.label} className="flex items-center gap-1.5 text-xs">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-primary"
              style={{ opacity: strength(index) }}
            />
            <span className="font-medium">{slice.label}</span>
            <span className="text-muted-foreground" data-numeric="">
              {formatPercentValue(slice.share, 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const strength = (index: number) => Math.max(0.22, 1 - index * 0.2);
