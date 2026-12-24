import { useId } from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

interface SegmentedProps<T extends string | number> {
  /** Accessible name of the group. */
  label: string;
  value: T | null;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
  className?: string;
  /** Stretch the segments across the available width. */
  fill?: boolean;
}

/**
 * One-of-many switch with a pill that slides to the choice. Selection is
 * marked by the raised pill, never by the primary colour: that is reserved
 * for the screen's one main action.
 */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className,
  fill = false,
}: SegmentedProps<T>) {
  const id = useId();
  const reduced = usePrefersReducedMotion();

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl border border-border bg-surface-raised p-1',
        fill && 'flex w-full',
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative h-9 shrink-0 whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-colors md:h-8',
              fill && 'flex-1',
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {active && (
              <motion.span
                layoutId={reduced ? undefined : `segment-${id}`}
                aria-hidden="true"
                className="absolute inset-0 rounded-lg border border-border bg-card shadow-sm"
                transition={{ type: 'spring', stiffness: 480, damping: 38 }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
