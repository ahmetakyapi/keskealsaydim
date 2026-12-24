import { monogramOf } from '@/lib/symbols';
import { cn } from '@/lib/utils';

const SIZE = {
  sm: 'h-8 w-8 rounded-[10px] text-xs',
  md: 'h-10 w-10 rounded-xl text-xs',
  lg: 'h-14 w-14 rounded-2xl text-lg',
} as const;

interface SymbolMarkProps {
  symbol: string;
  size?: keyof typeof SIZE;
  className?: string;
}

/**
 * Monogram tile standing in for a company logo. Drawn from the symbol alone:
 * no third-party image request, nothing to break. Grey, so a list of them stays quiet.
 */
export function SymbolMark({ symbol, size = 'md', className }: SymbolMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'symbol-mark flex shrink-0 select-none items-center justify-center font-semibold leading-none tracking-tight',
        SIZE[size],
        className
      )}
    >
      {monogramOf(symbol)}
    </span>
  );
}
