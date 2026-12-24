import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { useDelayedFlag } from '@/hooks/useDelayedFlag';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'press relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium',
    'disabled:pointer-events-none disabled:opacity-45',
    '[&[aria-disabled=true]:not([aria-busy=true])]:cursor-default [&[aria-disabled=true]:not([aria-busy=true])]:opacity-45',
  ],
  {
    variants: {
      variant: {
        default: 'bg-action text-action-foreground hover:bg-action-hover',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input hover:bg-accent',
        ghost: 'hover:bg-accent',
        link: 'underline decoration-input underline-offset-4 hover:decoration-foreground',
      },
      size: {
        default: 'h-11 px-4 md:h-10',
        lg: 'h-12 px-6 text-base',
        sm: 'hit h-9 px-3',
        icon: 'h-11 w-11 md:h-10 md:w-10 [&_svg]:h-5 [&_svg]:w-5',
        'icon-sm': 'hit h-9 w-9 [&_svg]:h-[1.125rem] [&_svg]:w-[1.125rem]',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Renders the single child, a link for example, as the button. */
  asChild?: boolean;
  /** Turns a ring in place of the label and ignores clicks; the width stays. */
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, loading = false, onClick, children, ...props },
    ref
  ) => {
    const ringing = useDelayedFlag(loading);
    const busy = loading || ringing;

    if (asChild)
      return (
        <Slot
          ref={ref}
          className={cn(buttonVariants({ variant, size }), className)}
          onClick={onClick}
          {...props}
        >
          {children}
        </Slot>
      );

    const idle = busy || props['aria-disabled'] === true || props['aria-disabled'] === 'true';
    const filled = !variant || variant === 'default' || variant === 'destructive';

    return (
      <button
        ref={ref}
        className={cn(
          buttonVariants({ variant, size }),
          className,
          // The label is hidden, not removed: it holds the width and is still read.
          ringing && 'text-transparent [&>:not([data-ring])]:opacity-0'
        )}
        // Never `disabled` while it works: that would throw the focus away.
        // A prevented click also keeps Enter in a field from submitting twice.
        onClick={idle ? (event) => event.preventDefault() : onClick}
        {...props}
        aria-busy={busy || undefined}
        aria-disabled={idle || undefined}
      >
        {children}
        {ringing && (
          <svg
            data-ring=""
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={cn(
              'absolute left-1/2 top-1/2 -ml-2 -mt-2 !h-4 !w-4 animate-spin',
              filled ? 'text-action-foreground' : 'text-foreground'
            )}
          >
            <circle
              cx="8"
              cy="8"
              r="6.75"
              pathLength="100"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="70 30"
            />
          </svg>
        )}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
