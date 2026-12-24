import { useMemo, useRef, useState, type ReactNode } from 'react';
import { SceneFigure, type FigureControl } from '@/components/scene/SceneFigure';
import { RidgeChart } from '@/components/scene/RidgeChart';
import { useFarSeries } from '@/components/scene/useFarSeries';
import { Disclosure } from '@/components/ui/disclosure';
import { Percent } from '@/components/ui/value';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { downsample } from '@/lib/chart';
import { assetName, spokenName } from '@/lib/symbols';
import { cn, formatWholeLira } from '@/lib/utils';
import { gapOf, verdictOf, type Voice } from '@/lib/wish';
import type { Comparison } from '@/types';
import { AllNumbers } from './AllNumbers';

const NONE = { dates: [], a: [], b: [] };
/** Heights count in lands, see `exact`. */
const PLOT = { today: 0.85, top: 1, floor: 0.27 };
const ROOMY = { land: 320, edge: 176 };
const COMPACT = { land: 264, edge: 14 };

interface CompareSceneProps {
  /** The question, standing in the sky. */
  sentence: ReactNode;
  /** The finished comparison, or null while there is none. */
  answer: Comparison | null;
  voice?: Voice;
  /** Prices are on their way. An older answer stays until they arrive. */
  pending?: boolean;
  /** Why there is no answer and what can be done, in the answer's place. */
  failed?: ReactNode;
  actions?: ReactNode;
}

/**
 * The question, its answer and the land it is read from, in one picture. The
 * app's own page and the public link of a shared wish are this same scene.
 */
export function CompareScene({
  sentence,
  answer,
  voice = 'you',
  pending = false,
  failed,
  actions,
}: CompareSceneProps) {
  const roomy = useMediaQuery('(min-width: 1280px)');
  const figureRef = useRef<FigureControl>(null);
  const [day, setDay] = useState<number | null>(null);
  const far = useFarSeries(answer?.symbolA ?? '', answer?.symbolB ?? '');

  const series = answer?.result.series;
  const chart = useMemo(() => {
    const points = downsample(series ?? [], 320);
    return points.length > 1
      ? {
          dates: points.map((point) => point.date),
          a: points.map((point) => point.valueA),
          b: points.map((point) => point.valueB),
        }
      : NONE;
  }, [series]);

  const last = chart.dates.length - 1;
  const reading = day !== null && day < last;
  const sides = answer && {
    a: { ...answer.result.symbolA, name: assetName(answer.symbolA) },
    b: { ...answer.result.symbolB, name: assetName(answer.symbolB) },
  };
  const a = reading ? chart.a[day] : (sides?.a.endValue ?? 0);
  const b = reading ? chart.b[day] : (sides?.b.endValue ?? 0);
  /** The answer on screen belongs to another question: only its land stays. */
  const stale = Boolean(failed);
  const said = answer && verdictOf(a, b, spokenName(answer.symbolA), { voice, thatDay: reading });
  // Keeps its line while a day is read, or the land would jump under the finger.
  const relief =
    answer &&
    sides &&
    verdictOf(sides.a.endValue, sides.b.endValue, spokenName(answer.symbolA), { voice }).relief;
  const gainOf = (value: number, start: number) => (start > 0 ? (value / start - 1) * 100 : 0);

  return (
    <section
      aria-label="Karşılaştırma"
      className="overflow-hidden rounded-3xl border border-border bg-card max-md:-mx-[--gutter] max-md:-mt-[--gutter] max-md:rounded-none max-md:border-x-0 max-md:border-t-0"
    >
      <RidgeChart
        {...chart}
        nameA={sides?.a.name ?? ''}
        nameB={sides?.b.name}
        noteA={sides && <Percent value={sides.a.profitPercent} className="text-sm font-medium" />}
        noteB={sides && <Percent value={sides.b.profitPercent} className="text-sm font-medium" />}
        far={far}
        plot={PLOT}
        exact={roomy ? ROOMY : COMPACT}
        sun={roomy ? [0.72, 1.24] : [0.83, 1.2]}
        bare={!roomy || stale || pending}
        onRead={setDay}
        onWalk={(at) => figureRef.current?.show(Math.abs(gapOf(chart.a[at], chart.b[at])))}
      >
        <div className="pointer-events-none relative grid gap-x-6 px-4 pt-4 sm:px-8 sm:pt-7 xl:grid-cols-[minmax(0,1fr)_auto] [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          {sentence}
          <div className="mt-5 min-h-[6.75rem] sm:mt-6 xl:order-3 xl:col-span-2 xl:min-h-[9.5rem]">
            {failed ? (
              <div
                role="alert"
                className="flex flex-col items-start gap-4 pt-1 text-lg font-medium xl:text-2xl [&_button]:bg-background"
              >
                {failed}
              </div>
            ) : said && sides ? (
              <div
                className={cn(
                  'figure-room transition-opacity duration-300',
                  pending && 'opacity-40'
                )}
                aria-busy={pending || undefined}
              >
                <SceneFigure
                  ref={figureRef}
                  value={Math.abs(gapOf(a, b))}
                  words={said.figure.startsWith('₺') ? undefined : said.figure}
                  from={0}
                  reading={day !== null}
                  className="[--most:3.75rem] md:[--most:5rem] xl:[--most:7rem]"
                />
                <p className="mt-1.5 text-lg font-medium xl:mt-3 xl:text-2xl xl:font-medium">
                  {said.line}
                  {relief && <span className={cn('block', reading && 'invisible')}>{relief}</span>}
                </p>
              </div>
            ) : (
              pending && (
                <p role="status" className="text-base text-foreground/75 xl:text-xl">
                  Fiyatlar getiriliyor…
                </p>
              )
            )}
          </div>
          {actions && (
            <div className="mt-3 flex items-center gap-1 xl:order-2 xl:mt-0 xl:self-start">
              {actions}
            </div>
          )}
        </div>
      </RidgeChart>

      {answer && sides && !stale && (
        <>
          <dl
            className={cn(
              'grid grid-cols-2 gap-4 px-4 pb-5 pt-1 transition-opacity duration-300 sm:px-8 xl:hidden',
              pending && 'opacity-40'
            )}
          >
            {(['a', 'b'] as const).map((side) => {
              const value = side === 'a' ? a : b;
              return (
                <div key={side} className="min-w-0">
                  <dt className="flex items-center gap-2 text-sm">
                    <span
                      className={cn(
                        'h-2.5 w-2.5 shrink-0 rounded-full',
                        side === 'a' ? 'bg-line-a' : 'bg-line-b'
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{sides[side].name}</span>
                  </dt>
                  <dd className="mt-0.5 text-2xl font-semibold" data-numeric="">
                    {formatWholeLira(value)}
                  </dd>
                  <dd>
                    <Percent
                      value={gainOf(value, sides[side].startValue)}
                      className="text-sm font-medium"
                    />
                  </dd>
                </div>
              );
            })}
          </dl>
          <Disclosure label="Bütün Sayılar" className="border-t border-border">
            <AllNumbers answer={answer} />
          </Disclosure>
        </>
      )}
    </section>
  );
}
