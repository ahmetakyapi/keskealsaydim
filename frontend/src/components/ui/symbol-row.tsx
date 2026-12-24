import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Sparkline } from './sparkline';
import { SymbolMark } from './symbol-mark';
import { displaySymbol } from '@/lib/symbols';
import { cn } from '@/lib/utils';

interface SymbolRowProps {
  symbol: string;
  /** Second line: the company, a quantity, a condition. */
  detail: ReactNode;
  /** Undefined keeps the chart's space while closes load; null drops it. */
  spark?: number[] | null;
  /** Right-aligned figures. */
  children: ReactNode;
  /** Extra cells between the chart and the figures, wide screens only. */
  columns?: ReactNode;
  /** Controls beside the link, never inside it. */
  actions?: ReactNode;
  to?: string;
  className?: string;
}

/** The app's one list row for an instrument: mark, name, month, figures. */
export function SymbolRow({
  symbol,
  detail,
  spark,
  children,
  columns,
  actions,
  to,
  className,
}: SymbolRowProps) {
  const row = (
    <Link
      to={to ?? `/stocks/${encodeURIComponent(symbol)}`}
      className={cn(
        'group -mx-2 flex min-h-[3.75rem] items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-accent/60 active:bg-accent',
        actions && 'mr-0 min-w-0 flex-1',
        className
      )}
    >
      <SymbolMark
        symbol={symbol}
        className="transition-transform duration-300 group-hover:scale-105"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{displaySymbol(symbol)}</span>
        <span className="block truncate text-xs text-muted-foreground">{detail}</span>
      </span>
      {spark !== null && <Sparkline values={spark} className="hidden w-20 sm:block" area={false} />}
      {columns}
      <span className="flex shrink-0 flex-col items-end gap-1 text-right">{children}</span>
    </Link>
  );

  if (!actions) return row;
  return (
    <div className="flex items-center gap-1">
      {row}
      {actions}
    </div>
  );
}
