import { cn } from '@/lib/utils';

interface RangeBarProps {
  low: number;
  high: number;
  value: number;
  /** Formats the two ends. */
  format: (value: number) => string;
  /** Names the range for a screen reader and, unless compact, on screen. */
  label: string;
  compact?: boolean;
  className?: string;
}

/** Where a price stands between a low and a high. */
export function RangeBar({ low, high, value, format, label, compact, className }: RangeBarProps) {
  if (!(high > low) || !(low > 0)) return null;
  const position = Math.min(100, Math.max(0, ((value - low) / (high - low)) * 100));

  return (
    <div className={className}>
      {!compact && <p className="mb-2 text-xs text-muted-foreground">{label}</p>}
      <div
        role="img"
        aria-label={`${label}: ${format(low)} ile ${format(high)} arasında, yüzde ${Math.round(position)} seviyesinde`}
        className="relative h-1.5 rounded-full bg-muted"
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-primary/35"
          style={{ width: `${position}%` }}
        />
        <span
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary"
          style={{ left: `${position}%` }}
        />
      </div>
      <p
        className={cn(
          'flex justify-between gap-3 text-xs text-muted-foreground',
          compact ? 'mt-1.5' : 'mt-2'
        )}
        aria-hidden="true"
        data-numeric=""
      >
        <span>{format(low)}</span>
        <span>{format(high)}</span>
      </p>
    </div>
  );
}
