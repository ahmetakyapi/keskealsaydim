import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { RidgeChart } from '@/components/scene/RidgeChart';
import { useFarSeries } from '@/components/scene/useFarSeries';
import { SentenceSlot, SymbolPicker } from '@/components/wish/SentenceSlot';
import { useDemoComparison } from '@/hooks/useQueries';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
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

const EMPTY = { dates: [], a: [], b: [] };
const YEARS = [1, 2, 3, 5] as const;
/** The money's part of the scene; a phone leaves more sky to the sentence. */
const PLOT = {
  wide: { today: 0.8, top: 0.5, floor: 0.17 },
  tall: { today: 0.7, top: 0.4, floor: 0.17 },
};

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

  const { far, names } = useFarSeries();
  const wide = useMediaQuery('(min-width: 768px)');
  const nameA = displaySymbol(symbolA);
  const nameB = displaySymbol(symbolB);
  const endA = data?.result.symbolA.endValue ?? 0;
  const endB = data?.result.symbolB.endValue ?? 0;

  return (
    <section id={id} className="scroll-anchor -mt-[var(--chrome-h)]">
      <RidgeChart
        {...(introDone ? series : EMPTY)}
        nameA={nameA}
        nameB={nameB}
        far={far}
        plot={wide ? PLOT.wide : PLOT.tall}
        sun={wide ? [0.72, 0.66] : [0.76, 0.52]}
        alive
        className="hero-scene"
      >
        <div className="pointer-events-none relative mx-auto w-full max-w-[90rem] px-4 pt-[calc(var(--chrome-h)+2.5rem)] sm:px-8 sm:pt-[calc(var(--chrome-h)+4.5rem)] lg:px-12 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          <Rise play={introDone}>
            <h1 className="wish max-w-[15ch] sm:max-w-[17ch]">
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
                className="max-w-xl text-lg leading-relaxed text-foreground/80 max-sm:min-h-[3.25em] sm:min-h-[1.6em] sm:text-xl"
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

        {demo.isError && (
          <div className="pointer-events-auto absolute inset-x-4 bottom-10 mx-auto max-w-md rounded-3xl bg-card">
            <ErrorState
              error={demo.error}
              title="Sonuç hesaplanamadı"
              onRetry={() => void demo.refetch()}
              retrying={demo.isFetching}
              compact
            />
          </div>
        )}

        {names.length > 0 && (
          <p className="absolute bottom-10 right-6 max-w-[13rem] text-right text-xs text-muted-foreground max-lg:hidden">
            Uzaktaki sırtlar: {names.join(', ')}
          </p>
        )}
      </RidgeChart>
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
