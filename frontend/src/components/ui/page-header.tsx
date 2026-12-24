import * as React from 'react';
import { cn } from '@/lib/utils';
import { SplitText } from '@/components/fx/SplitText';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
}

/** Consistent page title block; every screen was hand-rolling its own. */
export function PageHeader({ title, description, actions, meta, className }: PageHeaderProps) {
  return (
    // Title and actions share a row on phones too: a line of buttons under the
    // title pushed the content half a screen down.
    <header
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 sm:gap-x-6',
        className
      )}
    >
      <h1 className="display-sm text-2xl sm:text-3xl">
        <SplitText text={title} stagger={0.05} />
      </h1>
      {actions && <div className="flex items-center gap-2 sm:row-span-2">{actions}</div>}
      <div className={cn('col-span-2 min-w-0', actions && 'sm:col-span-1')}>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        {meta && <div className="mt-2 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
    </header>
  );
}
