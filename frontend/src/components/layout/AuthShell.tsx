import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { SplitText } from '@/components/fx/SplitText';
import { RidgeScene } from '@/components/scene/RidgeScene';
import { useWishLands } from '@/components/scene/useFarSeries';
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
 * Two-panel page for sign-in and sign-up.
 *
 * Left (desktop only): the headline and one real "what if", over the landscape
 * drawn from the landing page's data.
 * Right: the form, whose blocks rise in one after another.
 */
export function AuthShell({ headline, children, footnote }: AuthShellProps) {
  const { data } = useShowcase();
  const lands = useWishLands({ top: 0.46 });
  const pair = data?.pairs[0];
  const gap = pair
    ? pair.valuesB[pair.valuesB.length - 1] - pair.valuesA[pair.valuesA.length - 1]
    : 0;

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden lg:m-3 lg:mr-0 lg:block lg:rounded-[2rem] scene isolate">
        <RidgeScene lands={lands} sun={[0.36, 0.5]} />
        <div className="relative p-10">
          <Link to="/" aria-label="Keşke Alsaydım ana sayfa" className="inline-block">
            <BrandLogo size="md" />
          </Link>
        </div>

        <div className="relative px-10 pt-6">
          <h2 className="display max-w-[14ch] text-[clamp(2.5rem,4.4vw,4.5rem)]">
            <SplitText text={headline} delay={0.35} />
          </h2>
          {pair && data && (
            <p className="mt-5 max-w-sm animate-fade-in text-foreground/80">
              {pair.years} yıl önce {formatWholeLira(data.amount)} ile {pair.nameA} yerine{' '}
              {pair.nameB} alan bugün{' '}
              <span className="font-semibold text-foreground" data-numeric="">
                {formatWholeLira(Math.abs(gap))}
              </span>{' '}
              {gap >= 0 ? 'daha fazlasına' : 'daha azına'} sahip.
            </p>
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
