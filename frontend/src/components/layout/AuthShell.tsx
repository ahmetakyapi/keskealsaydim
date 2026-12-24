import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { PointerAurora } from '@/components/fx/PointerAurora';
import { SplitText } from '@/components/fx/SplitText';
import { DuelLine } from '@/components/ui/sparkline';
import { useShowcase } from '@/hooks/useQueries';
import { formatWholeLira } from '@/lib/utils';

interface AuthShellProps {
  /** Split into the left panel's headline. */
  headline: string;
  children: ReactNode;
  /** Small print under the form column. */
  footnote?: ReactNode;
}

/**
 * Two-panel stage for sign-in and sign-up.
 *
 * Left (desktop only): the headline over one real "what if", drawn from the
 * same data the landing page uses.
 * Right: the form, whose blocks rise in one after another.
 */
export function AuthShell({ headline, children, footnote }: AuthShellProps) {
  const { data } = useShowcase();
  const pair = data?.pairs[0];
  const gap = pair
    ? pair.valuesB[pair.valuesB.length - 1] - pair.valuesA[pair.valuesA.length - 1]
    : 0;

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative m-3 hidden overflow-hidden rounded-[2rem] border border-border bg-surface/70 lg:flex lg:flex-col lg:justify-between">
        <PointerAurora />

        <div className="relative p-10">
          <Link to="/" aria-label="Keşke Alsaydım ana sayfa" className="inline-block">
            <BrandLogo size="md" />
          </Link>
        </div>

        <div className="relative px-10">
          <h2 className="display text-[clamp(2.5rem,4.4vw,4.25rem)]">
            <SplitText
              text={headline}
              delay={0.35}
              wordClassName={(_, index) =>
                index === headline.split(' ').length - 1 ? 'text-primary' : undefined
              }
            />
          </h2>
        </div>

        <div className="relative min-h-72">
          {pair && data && (
            <figure className="animate-fade-in">
              <figcaption className="max-w-md px-10 text-muted-foreground">
                {pair.years} yıl önce {formatWholeLira(data.amount)} ile {pair.nameA} yerine{' '}
                {pair.nameB} alan bugün{' '}
                <span className="font-semibold text-foreground" data-numeric="">
                  {formatWholeLira(Math.abs(gap))}
                </span>{' '}
                {gap >= 0 ? 'daha fazlasına' : 'daha azına'} sahip.
              </figcaption>
              <DuelLine valuesA={pair.valuesA} valuesB={pair.valuesB} className="mt-6 h-52" />
            </figure>
          )}
        </div>
      </aside>

      <div className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="stagger-children w-full max-w-md">
          <Link
            to="/"
            className="group mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
              aria-hidden="true"
            />
            Ana sayfaya dön
          </Link>

          {children}

          {footnote && <p className="mt-6 text-center text-xs text-muted-foreground">{footnote}</p>}
        </div>
      </div>
    </div>
  );
}
