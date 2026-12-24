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

/**
 * Column names for a list of `SymbolRow`s. The line is a month and the badge
 * is today, so a red line beside a green badge needs saying which is which.
 */
export function SymbolListHead({
  columns,
  figures,
  figuresClassName,
  withActions,
}: {
  columns?: ReactNode;
  figures: string;
  /** Same width the rows give their figures. */
  figuresClassName: string;
  withActions?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'hidden items-center gap-3 border-b border-border/70 pb-2 text-xs text-muted-foreground sm:flex',
        withActions && 'pr-12'
      )}
    >
      <span className="flex-1">Hisse</span>
      <span className="w-20 md:hidden lg:block xl:w-28">Son 1 Ay</span>
      {columns}
      <span className={cn('text-right', figuresClassName)}>{figures}</span>
    </div>
  );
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
      {spark !== null && (
        <Sparkline
          values={spark}
          className="hidden w-20 sm:block md:hidden lg:block xl:w-28"
          area={false}
        />
      )}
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
