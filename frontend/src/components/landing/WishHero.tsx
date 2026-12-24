import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { GapChart } from '@/components/wish/GapChart';
import { SentenceSlot, SymbolPicker } from '@/components/wish/SentenceSlot';
import { useDemoComparison } from '@/hooks/useQueries';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { downsample } from '@/lib/chart';
import { displaySymbol } from '@/lib/symbols';
import { cn, EASE_BRAND, formatWholeLira } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useMotionStore } from '@/stores/motionStore';

export interface Wish {
  symbolA: string;
  symbolB: string;
  years: number;
  amount: number;
}

const YEARS = [1, 2, 3, 5] as const;
const AMOUNTS = [1_000, 10_000, 50_000, 100_000] as const;

/**
 * The first screen is the product's one sentence. Its words are the inputs,
 * and the chart under it answers with real prices from the public endpoint.
 */
export function WishHero({
  id,
  symbolA,
  symbolB,
  years,
  amount,
  onChange,
}: Wish & { id: string; onChange: (next: Partial<Wish>) => void }) {
  const introDone = useMotionStore((state) => state.introDone);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  // The cache key carries the words, so a quick change of mind cannot leave a
  // stale chart on screen.
  const demo = useDemoComparison(symbolA, symbolB, years, amount);
  const data = demo.data;

  const series = useMemo(() => {
    const points = downsample(data?.result.series ?? [], 320);
    return {
      dates: points.map((point) => point.date),
      a: points.map((point) => point.valueA),
      b: points.map((point) => point.valueB),
    };
  }, [data]);

  const nameA = displaySymbol(symbolA);
  const nameB = displaySymbol(symbolB);
  const endA = data?.result.symbolA.endValue ?? 0;
  const endB = data?.result.symbolB.endValue ?? 0;

  return (
    <section id={id} className="scroll-anchor hero-fit relative flex flex-col">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:pt-16">
        <Rise play={introDone}>
          <h1 className="wish max-w-4xl">
            Keşke{' '}
            <SentenceSlot
              label="Ne zaman"
              content={(close) => (
                <Choices
                  options={YEARS.map((value) => ({ value, label: `${value} yıl önce` }))}
                  value={years}
                  onPick={(value) => {
                    onChange({ years: value });
                    close();
                  }}
                />
              )}
            >
              {years} yıl önce
            </SentenceSlot>{' '}
            <SentenceSlot
              label="Aldığınız hisse"
              tone="a"
              content={(close) => (
                <SymbolPicker
                  label="Aldığınız Hisse"
                  value={symbolA}
                  exclude={symbolB}
                  onPick={(symbol) => {
                    onChange({ symbolA: symbol });
                    close();
                  }}
                />
              )}
            >
              {nameA}
            </SentenceSlot>{' '}
            yerine{' '}
            <SentenceSlot
              label="Alabileceğiniz hisse"
              tone="b"
              content={(close) => (
                <SymbolPicker
                  label="Alabileceğiniz Hisse"
                  value={symbolB}
                  exclude={symbolA}
                  onPick={(symbol) => {
                    onChange({ symbolB: symbol });
                    close();
                  }}
                />
              )}
            >
              {nameB}
            </SentenceSlot>{' '}
            alsaydım.
          </h1>
        </Rise>

        <Rise play={introDone} delay={0.15}>
          <div className="mt-5 flex flex-col items-start gap-6">
            <p
              className="max-w-3xl text-lg leading-relaxed text-muted-foreground max-sm:min-h-[3.25em] sm:min-h-[1.6em] sm:text-xl"
              role="status"
              aria-live="polite"
            >
              {demo.isError
                ? 'Bu ikilinin sonucu şu anda alınamıyor.'
                : data && (
                    <>
                      {endB < endA && 'İyi ki almamışsınız: '}
                      <SentenceSlot
                        label="Tutar"
                        content={(close) => (
                          <Choices
                            options={AMOUNTS.map((value) => ({
                              value,
                              label: formatWholeLira(value),
                            }))}
                            value={amount}
                            onPick={(value) => {
                              onChange({ amount: value });
                              close();
                            }}
                          />
                        )}
                      >
                        {formatWholeLira(amount)}
                      </SentenceSlot>{' '}
                      bugün{' '}
                      <AnimatedNumber
                        value={endB}
                        format="currency"
                        className="font-semibold text-foreground"
                      />{' '}
                      olurdu. {nameA} ile{' '}
                      <AnimatedNumber
                        value={endA}
                        format="currency"
                        className="font-semibold text-foreground"
                      />{' '}
                      oldu.
                    </>
                  )}
            </p>
            <Button size="lg" asChild className="group">
              <Link to={isAuthenticated ? '/compare' : '/register'}>
                {isAuthenticated ? 'Karşılaştırma Yap' : 'Hesap Oluştur'}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Button>
          </div>
        </Rise>
      </div>

      <div className="mx-auto mt-8 flex min-h-[17rem] w-full max-w-6xl flex-1 flex-col px-4 pb-8 lg:max-h-[30rem]">
        {demo.isError ? (
          <div>
            <ErrorState
              error={demo.error}
              title="Sonuç hesaplanamadı"
              onRetry={() => void demo.refetch()}
              retrying={demo.isFetching}
              compact
            />
          </div>
        ) : series.dates.length > 1 && introDone ? (
          <GapChart {...series} nameA={nameA} nameB={nameB} className="flex-1" />
        ) : null}
      </div>
    </section>
  );
}

function Choices<T extends number>({
  options,
  value,
  onPick,
}: {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: number;
  onPick: (value: T) => void;
}) {
  return (
    <ul className="grid gap-1">
      {options.map((option) => (
        <li key={option.value}>
          <button
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onPick(option.value)}
            className={cn(
              'flex h-11 w-full items-center rounded-xl px-3 text-left text-base font-medium transition-colors hover:bg-accent aria-pressed:bg-accent'
            )}
          >
            {option.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Rise({
  play,
  delay = 0,
  children,
}: {
  play: boolean;
  delay?: number;
  children: React.ReactNode;
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 36 }}
      animate={play || reduced ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, ease: EASE_BRAND, delay }}
    >
      {children}
    </motion.div>
  );
}
