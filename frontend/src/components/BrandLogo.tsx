import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const MARK_SIZE = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-14 w-14' } as const;
const TEXT_SIZE = { sm: 'text-base', md: 'text-lg', lg: 'text-xl' } as const;

/**
 * The mark is a K made of one starting line and two paths leaving it: the one
 * you took and, in amber, the one you wish you had. The same two colours draw
 * every comparison in the app. The PNG icons in `public/` are this drawing.
 */
export function BrandLogo({ size = 'md', showText = true, className }: Readonly<BrandLogoProps>) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('shrink-0', MARK_SIZE[size])}>
        <rect width="32" height="32" rx="9" className="fill-action" />
        <g fill="none" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10.5 8v16M10.5 17l4.6-.6L21.8 24" className="stroke-action-foreground" />
          <path d="M15.1 16.4L22.3 8" className="stroke-[hsl(var(--mark-amber))]" />
        </g>
      </svg>
      {showText ? (
        // `whitespace-nowrap`: at 390px the header is tight enough that the
        // word mark broke across two lines.
        <span
          className={cn(
            'whitespace-nowrap font-semibold tracking-[-0.02em] text-foreground',
            TEXT_SIZE[size]
          )}
        >
          Keşke Alsaydım
        </span>
      ) : (
        <span className="sr-only">Keşke Alsaydım</span>
      )}
    </span>
  );
}
