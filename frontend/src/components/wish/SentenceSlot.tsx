import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SymbolSearch } from '@/components/SymbolSearch';
import { SymbolMark } from '@/components/ui/symbol-mark';
import { displaySymbol } from '@/lib/symbols';
import { cn } from '@/lib/utils';

interface SentenceSlotProps {
  /** What the word stands for, read before its value by screen readers. */
  label: string;
  /** The word itself. */
  children: ReactNode;
  /** `a` and `b` carry the colour of their line; `plain` is underlined. */
  tone?: 'a' | 'b' | 'plain';
  error?: string;
  /** The picker. Gets a function that closes it. */
  content: (close: () => void) => ReactNode;
  onClose?: () => void;
}

// Whole names: Tailwind drops classes it cannot find in the source.
const TONE = { a: 'slot-a', b: 'slot-b', plain: 'slot-plain' } as const;

/** A word of the sentence that opens its own picker. */
export function SentenceSlot({
  label,
  children,
  tone = 'plain',
  error,
  content,
  onClose,
}: SentenceSlotProps) {
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    setOpen(next);
    if (!next) onClose?.();
  };

  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-invalid={error ? true : undefined}
          className={cn('slot', TONE[tone], error && 'slot-error')}
        >
          <span className="sr-only">{label}: </span>
          {children}
          <ChevronDown aria-hidden="true" className="slot-caret" strokeWidth={2.5} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label={label}>
        {content(() => change(false))}
      </PopoverContent>
    </Popover>
  );
}

const QUICK = [
  'THYAO',
  'ASELS',
  'GARAN',
  'BIMAS',
  'TUPRS',
  'EREGL',
  'AAPL',
  'NVDA',
  'SISE',
] as const;

/** Search plus eight well-known shares, for a slot that names a share. */
export function SymbolPicker({
  label,
  value,
  exclude,
  onPick,
}: {
  label: string;
  value: string;
  /** The other side of the comparison. */
  exclude?: string;
  onPick: (symbol: string, name: string) => void;
}) {
  return (
    <>
      <SymbolSearch label={label} onSelect={(item) => onPick(item.symbol, item.name)} autoFocus />
      <ul className="mt-3 grid grid-cols-2 gap-1">
        {QUICK.filter((symbol) => symbol !== exclude)
          .slice(0, 8)
          .map((symbol) => (
            <li key={symbol}>
              <button
                type="button"
                aria-pressed={symbol === value}
                onClick={() => onPick(symbol, '')}
                className="flex h-11 w-full items-center gap-2.5 rounded-xl px-2 text-left text-sm font-medium transition-colors hover:bg-accent aria-pressed:bg-accent"
              >
                <SymbolMark symbol={symbol} size="sm" />
                {displaySymbol(symbol)}
              </button>
            </li>
          ))}
      </ul>
    </>
  );
}
