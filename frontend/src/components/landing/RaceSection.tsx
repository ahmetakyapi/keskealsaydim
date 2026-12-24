import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SplitText } from '@/components/fx/SplitText';
import { RidgeScene, type SceneControl, type SceneLand } from '@/components/scene/RidgeScene';
import { useShowcase } from '@/hooks/useQueries';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { chartRidge, ridgeLine, stackLabels } from '@/lib/ridge';
import { sampleAt } from '@/lib/spark';
import { cn, formatWholeLira } from '@/lib/utils';
import type { Showcase } from '@/types';

/** Two colours at most: the yardsticks are grey and the leader is ink. */
const TONES: Record<string, { color: string; tint?: 'a' | 'b' }> = {
  'USDTRY=X': { color: 'var(--foreground) / 0.45' },
  'XU100.IS': { color: 'var(--foreground) / 0.6' },
  'GC=F': { color: 'var(--line-b)', tint: 'b' },
  THYAO: { color: 'var(--line-a)', tint: 'a' },
  NVDA: { color: 'var(--foreground)' },
};
const toneOf = (symbol: string) => TONES[symbol] ?? { color: 'var(--foreground)' };

/** The land is complete slightly before the pin lets go, so the result rests. */
const DRAW_UNTIL = 0.86;
/** The lowest value's height, and the leader's. */
const FLOOR = 0.13;
const TOP = 0.66;
const NO_LANDS: SceneLand[] = [];

const monthFormat = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' });

/**
 * The page's centrepiece: the same money sent down five paths, raised as five
 * mountains by the reader's own scroll. The scale grows with the leader, so
 * the starting plain sinks as the paths pull apart.
 *
 * Every frame writes straight to the scene and the DOM through refs; React
 * only re-renders when the race ends.
 */
export function RaceSection({ id }: { id?: string }) {
  const showcase = useShowcase();
  const reduced = usePrefersReducedMotion();
  const ready = (showcase.data?.race.assets.length ?? 0) > 1;

  // Nothing to race without data; the page reads fine without the section.
  if (showcase.isError || (showcase.isSuccess && !ready)) return null;
  if (!showcase.data)
    return <section id={id} className={cn('scroll-anchor', reduced ? 'h-svh' : 'h-[360vh]')} />;
  return <Race id={id} data={showcase.data} pinned={!reduced} />;
}

function Race({ id, data, pinned }: { id?: string; data: Showcase; pinned: boolean }) {
  const { amount, race } = data;
  const { assets, dates } = race;
  const count = dates.length;
  const wide = useMediaQuery('(min-width: 768px)');
  const right = wide ? 0.8 : 0.6;

  const sectionRef = useRef<HTMLElement>(null);
  const control = useRef<SceneControl>(null);
  const paths = useRef<Array<SVGPathElement | null>>([]);
  const dots = useRef<Array<HTMLSpanElement | null>>([]);
  const labels = useRef<Array<HTMLSpanElement | null>>([]);
  const values = useRef<Array<HTMLSpanElement | null>>([]);
  const dateLabel = useRef<HTMLParagraphElement>(null);
  const [finished, setFinished] = useState(!pinned);

  const ends = useMemo(() => assets.map((asset) => asset.values[count - 1]), [assets, count]);
  /** Tallest first: the mountain at the back is the one that ends highest. */
  const depth = useMemo(
    () => assets.map((_, index) => index).sort((one, two) => ends[two] - ends[one]),
    [assets, ends]
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const draw = useCallback(
    (progress: number) => {
      // Starts a little in, so the first screen already shows where it is.
      const t = Math.min(1, 0.03 + Math.max(0, progress / DRAW_UNTIL) * 0.97);
      const head = t * (count - 1);
      const whole = Math.floor(head);

      let peak = amount * 1.6;
      const now = assets.map((asset) => {
        for (let i = 0; i <= whole; i += 1) if (asset.values[i] > peak) peak = asset.values[i];
        const value = sampleAt(asset.values, t);
        if (value > peak) peak = value;
        return value;
      });
      const heightOf = (value: number) => FLOOR + (value / peak) * (TOP - FLOOR);
      const today = t * right;

      const lands = depth.map<SceneLand>((index, order) => ({
        id: assets[index].symbol,
        // The whole width is five years; the scene cuts off what is ahead.
        heights: chartRidge(assets[index].values, heightOf, right),
        near: 0.3 + (order / (depth.length - 1)) * 0.7,
        tint: toneOf(assets[index].symbol).tint,
        ends: true,
      }));
      control.current?.show(lands, today);

      const places = stackLabels(
        now.map((value) => (1 - heightOf(value)) * 100),
        wide ? 7.4 : 6.4
      );
      for (const land of lands) {
        const index = assets.findIndex((asset) => asset.symbol === land.id);
        paths.current[index]?.setAttribute('d', ridgeLine(land.heights, today));
        const dot = dots.current[index];
        if (dot)
          dot.style.transform = `translate(${today * 100}%, ${(1 - heightOf(now[index])) * 100}%)`;
        const label = labels.current[index];
        if (label) label.style.transform = `translate(${today * 100}%, ${places[index]}%)`;
        const value = values.current[index];
        if (value) value.textContent = formatWholeLira(now[index]);
      }

      if (dateLabel.current) {
        const [year, month] = dates[Math.round(head)].split('-').map(Number);
        dateLabel.current.textContent = monthFormat.format(new Date(year, month - 1, 1));
      }
      setFinished(t >= 1);
    },
    [amount, assets, count, dates, depth, right, wide]
  );

  useEffect(() => draw(pinned ? scrollYProgress.get() : 1), [draw, pinned, scrollYProgress]);
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (pinned) draw(latest);
  });

  const best = assets[ends.indexOf(Math.max(...ends))];
  const spread = Math.max(...ends) - Math.min(...ends);
  const span = Number(dates[count - 1].slice(0, 4)) - Number(dates[0].slice(0, 4));

  return (
    <section
      ref={sectionRef}
      id={id}
      className={cn('scroll-anchor relative', pinned && 'h-[360vh]')}
    >
      <div
        className={cn(
          'scene isolate h-svh min-h-[36rem] overflow-hidden',
          pinned ? 'sticky top-0' : 'relative'
        )}
      >
        <RidgeScene lands={NO_LANDS} control={control} sun={wide ? [0.9, 0.62] : [0.84, 0.7]} />

        <div className="relative mx-auto flex w-full max-w-[90rem] flex-wrap items-start justify-between gap-x-10 gap-y-4 px-4 pt-20 sm:px-8 lg:px-12 lg:pt-24">
          <div>
            <h2 className="display text-[clamp(2.5rem,6vw,6rem)]">
              <SplitText text="Aynı Parayla Beş Yol" trigger="view" />
            </h2>
            <p className="mt-3 max-w-md text-foreground/80 sm:text-lg lg:mt-5">
              {span} yıl önce {formatWholeLira(amount)} ile yola çıktık. Her sırt, o paranın gerçek
              fiyatlarla geldiği yer.
            </p>
          </div>
          <p
            ref={dateLabel}
            aria-hidden="true"
            className="display-sm text-xl sm:text-2xl lg:pt-3 lg:text-3xl"
          />
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            {assets.map((asset, index) => (
              <path
                key={asset.symbol}
                ref={(node) => {
                  paths.current[index] = node;
                }}
                fill="none"
                stroke={`hsl(${toneOf(asset.symbol).color})`}
                strokeWidth="2.25"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {assets.map((asset, index) => (
            // Wrappers as large as the scene, so percentage transforms place
            // the dot and its label without touching layout.
            <span key={asset.symbol}>
              <span
                ref={(node) => {
                  dots.current[index] = node;
                }}
                className="absolute inset-0"
              >
                <span
                  className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-background/80"
                  style={{ backgroundColor: `hsl(${toneOf(asset.symbol).color.split(' /')[0]})` }}
                />
              </span>
              <span
                ref={(node) => {
                  labels.current[index] = node;
                }}
                className="absolute inset-0"
              >
                <span className="absolute -translate-y-1/2 whitespace-nowrap pl-4 text-xs leading-tight sm:pl-5 sm:text-sm">
                  <span className="block text-foreground/80">{asset.name}</span>
                  <span
                    ref={(node) => {
                      values.current[index] = node;
                    }}
                    data-numeric=""
                    className="block font-semibold sm:text-lg"
                  />
                </span>
              </span>
            </span>
          ))}
        </div>

        <div
          className={cn(
            'absolute inset-x-0 bottom-0 mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 pb-6 transition-[opacity,transform] duration-700 sm:px-8 lg:px-12',
            finished ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
          )}
          aria-hidden={!finished}
        >
          <p className="text-sm sm:text-lg">
            En iyi yol <span className="font-semibold">{best.name}</span> oldu. En zayıfıyla
            arasında{' '}
            <span className="font-semibold" data-numeric="">
              {formatWholeLira(spread)}
            </span>{' '}
            var.
          </p>
          <Button variant="outline" asChild className="bg-background max-lg:hidden">
            <a href="#demo" tabIndex={finished ? undefined : -1}>
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              Kendi Hisselerinizle Deneyin
            </a>
          </Button>
        </div>
      </div>

      {/* The race itself is visual; this is its result, readable at once. */}
      <table className="sr-only">
        <caption>
          {formatWholeLira(amount)} tutarın {dates[0]} ile {dates[count - 1]} arasında ulaştığı
          değer
        </caption>
        <tbody>
          {assets.map((asset, index) => (
            <tr key={asset.symbol}>
              <th scope="row">{asset.name}</th>
              <td>{formatWholeLira(ends[index])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
