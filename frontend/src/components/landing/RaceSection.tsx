import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { SplitText } from '@/components/fx/SplitText';
import { useShowcase } from '@/hooks/useQueries';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { sampleAt } from '@/lib/spark';
import { cn, formatWholeLira } from '@/lib/utils';
import type { Showcase } from '@/types';

/** One line colour per path; the dollar, the yardstick, stays grey. */
const TONES: Record<string, string> = {
  'USDTRY=X': 'var(--muted-foreground)',
  'XU100.IS': 'var(--mark-5)',
  'GC=F': 'var(--mark-4)',
  THYAO: 'var(--primary)',
  NVDA: 'var(--secondary)',
};
const toneOf = (symbol: string) => TONES[symbol] ?? 'var(--mark-6)';

/** The line is complete slightly before the pin lets go, so the result rests. */
const DRAW_UNTIL = 0.86;
const VIEW = { width: 1000, height: 500 };

const monthFormat = new Intl.DateTimeFormat('tr-TR', {
  month: 'long',
  year: 'numeric',
});

/**
 * The page's centrepiece: the same money sent down five paths, drawn by the
 * reader's own scroll. The vertical scale grows with the leader, so the
 * starting line sinks as the paths pull apart.
 *
 * Every frame writes straight to the DOM through refs; React only re-renders
 * when the ranking changes.
 */
export function RaceSection({ id }: { id?: string }) {
  const showcase = useShowcase();
  const reduced = usePrefersReducedMotion();
  const ready = (showcase.data?.race.assets.length ?? 0) > 1;

  // Nothing to race without data; the page reads fine without the section.
  if (showcase.isError || (showcase.isSuccess && !ready)) return null;

  if (!showcase.data) {
    return (
      <section id={id} className={cn('scroll-anchor', !reduced && 'h-[320vh]')}>
        <div className="mx-auto flex h-svh max-w-7xl items-center px-4">
          <ShimmerBlock className="h-[60svh] w-full rounded-3xl" />
        </div>
      </section>
    );
  }

  return <Race id={id} data={showcase.data} pinned={!reduced} />;
}

function Race({ id, data, pinned }: { id?: string; data: Showcase; pinned: boolean }) {
  const { amount, race } = data;
  const { assets, dates } = race;
  const count = dates.length;

  const sectionRef = useRef<HTMLElement>(null);
  const paths = useRef<Array<SVGPathElement | null>>([]);
  const dots = useRef<Array<HTMLSpanElement | null>>([]);
  const values = useRef<Array<HTMLSpanElement | null>>([]);
  const bars = useRef<Array<HTMLSpanElement | null>>([]);
  const baseline = useRef<HTMLDivElement>(null);
  const dateLabel = useRef<HTMLParagraphElement>(null);

  const [order, setOrder] = useState(() => assets.map((_, index) => index));
  const [finished, setFinished] = useState(!pinned);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const draw = useCallback(
    (progress: number) => {
      const t = Math.min(1, Math.max(0, progress / DRAW_UNTIL));
      const head = t * (count - 1);
      const whole = Math.floor(head);

      let peak = amount * 1.6;
      const now = assets.map((asset) => {
        for (let i = 0; i <= whole; i += 1) if (asset.values[i] > peak) peak = asset.values[i];
        const value = sampleAt(asset.values, t);
        if (value > peak) peak = value;
        return value;
      });
      const top = peak * 1.06;
      const yOf = (value: number) => (1 - value / top) * VIEW.height;
      const xOf = (index: number) => (index / (count - 1)) * VIEW.width;

      assets.forEach((asset, index) => {
        let d = `M0 ${yOf(asset.values[0]).toFixed(1)}`;
        for (let i = 1; i <= whole; i += 1)
          d += `L${xOf(i).toFixed(1)} ${yOf(asset.values[i]).toFixed(1)}`;
        d += `L${xOf(head).toFixed(1)} ${yOf(now[index]).toFixed(1)}`;
        paths.current[index]?.setAttribute('d', d);

        const dot = dots.current[index];
        if (dot) {
          const x = (xOf(head) / VIEW.width) * 100;
          const y = (yOf(now[index]) / VIEW.height) * 100;
          dot.style.transform = `translate(${x}%, ${y}%)`;
        }
        const label = values.current[index];
        if (label) label.textContent = formatWholeLira(now[index]);
        const bar = bars.current[index];
        if (bar) bar.style.transform = `scaleX(${now[index] / Math.max(...now)})`;
      });

      if (baseline.current)
        baseline.current.style.transform = `translateY(${(yOf(amount) / VIEW.height) * 100}%)`;
      if (dateLabel.current) {
        const [year, month] = dates[Math.round(head)].split('-').map(Number);
        dateLabel.current.textContent = monthFormat.format(new Date(year, month - 1, 1));
      }

      const ranking = now.map((_, index) => index).sort((a, b) => now[b] - now[a]);
      setOrder((current) => (current.every((item, i) => item === ranking[i]) ? current : ranking));
      setFinished(t >= 1);
    },
    [amount, assets, count, dates]
  );

  useEffect(() => draw(pinned ? scrollYProgress.get() : 1), [draw, pinned, scrollYProgress]);
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (pinned) draw(latest);
  });

  const years = useMemo(() => {
    const seen = new Set<string>();
    return dates.flatMap((date, index) => {
      const year = date.slice(0, 4);
      if (seen.has(year)) return [];
      seen.add(year);
      // The first sample is mid-year; labelling it would crowd the next one.
      return index === 0 ? [] : [{ year, left: (index / (count - 1)) * 100 }];
    });
  }, [dates, count]);

  const ends = assets.map((asset) => asset.values[count - 1]);
  const best = assets[ends.indexOf(Math.max(...ends))];
  const spread = Math.max(...ends) - Math.min(...ends);
  const span = Math.round(
    count > 1 ? Number(dates[count - 1].slice(0, 4)) - Number(dates[0].slice(0, 4)) : 0
  );

  return (
    <section
      ref={sectionRef}
      id={id}
      className={cn(
        'scroll-anchor relative border-y border-border bg-surface/40',
        pinned && 'h-[320vh]'
      )}
    >
      <div
        className={cn(
          'flex flex-col justify-center overflow-hidden',
          pinned ? 'sticky top-0 h-svh' : 'py-20'
        )}
      >
        <div className="mx-auto grid w-full max-w-7xl gap-x-14 gap-y-5 px-4 pt-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:pt-10">
          <div className="contents lg:block">
            <div className="order-1">
              <h2 className="display text-[clamp(2.25rem,5vw,4.5rem)]">
                <SplitText text="Aynı Para, Beş Yol" trigger="view" />
              </h2>
              <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base lg:mt-5">
                {span} yıl önce {formatWholeLira(amount)} ile yola çıktık.{' '}
                {pinned && 'Kaydırdıkça zaman ilerliyor. '}Her çizgi, o paranın gerçek fiyatlarla
                geldiği yer.
              </p>
            </div>

            <ol className="order-3 space-y-1 lg:mt-8 lg:space-y-2" aria-hidden="true">
              {order.map((index) => {
                const asset = assets[index];
                return (
                  <motion.li
                    key={asset.symbol}
                    layout={pinned ? 'position' : false}
                    transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                    className="relative py-1.5 lg:py-2"
                    style={{ '--tone': toneOf(asset.symbol) } as React.CSSProperties}
                  >
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="flex items-center gap-2.5 text-sm font-medium lg:text-base">
                        <span className="h-2.5 w-2.5 rounded-full bg-[hsl(var(--tone))]" />
                        {asset.name}
                      </span>
                      <span
                        ref={(node) => {
                          values.current[index] = node;
                        }}
                        data-numeric=""
                        className="text-base font-semibold lg:text-lg"
                      />
                    </span>
                    <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted">
                      <span
                        ref={(node) => {
                          bars.current[index] = node;
                        }}
                        className="block h-full origin-left rounded-full bg-[hsl(var(--tone))]"
                      />
                    </span>
                  </motion.li>
                );
              })}
            </ol>
          </div>

          <div className="order-2 min-w-0" aria-hidden="true">
            <p
              ref={dateLabel}
              className="display-sm text-lg text-muted-foreground lg:mb-4 lg:text-right lg:text-2xl"
            />
            <div className="relative h-[27svh] lg:h-[56svh]">
              <svg
                viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
              >
                {assets.map((asset, index) => (
                  <path
                    key={asset.symbol}
                    ref={(node) => {
                      paths.current[index] = node;
                    }}
                    fill="none"
                    stroke={`hsl(${toneOf(asset.symbol)})`}
                    strokeWidth={asset.symbol === 'USDTRY=X' ? 2 : 2.75}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>

              <div
                ref={baseline}
                className="absolute inset-0 border-t border-dashed border-muted-foreground/40"
              >
                <span className="absolute right-0 top-1.5 text-xs text-muted-foreground">
                  Başlangıç: {formatWholeLira(amount)}
                </span>
              </div>

              {assets.map((asset, index) => (
                // The wrapper is as large as the chart, so a percentage transform
                // places the dot without touching layout.
                <span
                  key={asset.symbol}
                  ref={(node) => {
                    dots.current[index] = node;
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  <span
                    className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background"
                    style={{
                      backgroundColor: `hsl(${toneOf(asset.symbol)})`,
                      boxShadow: `0 0 18px hsl(${toneOf(asset.symbol)} / 0.7)`,
                    }}
                  />
                </span>
              ))}
            </div>
            <div className="relative mt-3 h-5 border-t border-border">
              {years.map((item) => (
                <span
                  key={item.year}
                  className="absolute top-1.5 -translate-x-1/2 text-xs text-muted-foreground"
                  style={{ left: `${item.left}%` }}
                >
                  {item.year}
                </span>
              ))}
            </div>
          </div>

          <div
            className={cn(
              'order-4 flex flex-wrap items-center justify-between gap-3 transition-[opacity,transform] duration-700 lg:col-span-2 lg:mt-4',
              finished ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
            )}
            aria-hidden={!finished}
          >
            <p className="text-sm sm:text-base">
              En iyi yol <span className="font-semibold">{best.name}</span> oldu. En zayıfıyla
              arasında{' '}
              <span className="font-semibold" data-numeric="">
                {formatWholeLira(spread)}
              </span>{' '}
              var.
            </p>
            <Button variant="outline" asChild className="max-lg:hidden">
              <a href="#demo" tabIndex={finished ? undefined : -1}>
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
                Kendi Hisselerinizle Deneyin
              </a>
            </Button>
          </div>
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
