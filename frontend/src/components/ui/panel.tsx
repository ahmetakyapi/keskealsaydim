import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card } from './card';
import { cn } from '@/lib/utils';

interface PanelProps {
  title: string;
  /** One line under the title, only when the title cannot carry it alone. */
  description?: string;
  /** Where the whole list lives. */
  link?: { to: string; label: string };
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Titled card. Fills its grid cell, so neighbours always end level. */
export function Panel({
  title,
  description,
  link,
  actions,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  return (
    <Card className={cn('flex h-full min-w-0 flex-col', className)}>
      <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
        <div className="min-w-0">
          <h2 className="display-sm text-base leading-6">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {link && (
          <Link
            to={link.to}
            className="group -my-2 -mr-2 inline-flex h-10 shrink-0 items-center gap-1 rounded-lg px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {link.label}
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        )}
        {actions}
      </div>
      <div className={cn('flex flex-1 flex-col px-5 pb-5 sm:px-6 sm:pb-6', bodyClassName)}>
        {children}
      </div>
    </Card>
  );
}
