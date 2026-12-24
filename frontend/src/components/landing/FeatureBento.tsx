import { useMemo, useState } from 'react';
import { BellRing, Link2 } from 'lucide-react';
import { Reveal } from '@/components/Motion';
import { SectionHeading } from '@/components/fx/SectionHeading';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { Segmented } from '@/components/ui/segmented';
import { TargetChart } from '@/components/ui/target-chart';
import { DuelLine } from '@/components/ui/sparkline';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { useMarketOverview, useShowcase, useSparks } from '@/hooks/useQueries';
import { extentOf, linePath, sparkFor, toPoints } from '@/lib/spark';
import { cn, formatCurrency, formatPrice, formatWholeLira } from '@/lib/utils';
import type { Showcase } from '@/types';

/** The example portfolio: equal money into two of the race's stocks. */
const EXAMPLE = ['THYAO', 'NVDA'] as const;

/**
 * What an account adds, each shown by its own small working piece rather
 * than a repeated screenshot. All figures come from the page's live queries.
 */
export function FeatureBento({ id }: { id: string }) {
  const showcase = useShowcase();

  return (
    <section id={id} className="scroll-anchor relative">
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:py-28">
        <SectionHeading
          align="left"
          title="Aldıklarınız İçin de Aynı Soru"
          description="Hesabınıza yatırımlarınızı ekleyin; uygulama her gün sizin yerinize sorsun."
        />

        <div className="grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
          <Reveal className="lg:col-span-2 lg:row-span-2" amount={0.15}>
            <Tile
              title="Portföyünüz mü, Altın mı?"
              body="Her alışınızı aynı gün, aynı tutarla dolara, altına ya da BIST 100'e yapmış gibi hesaplar; ikisini aynı grafikte çizer."
              className="h-full"
            >
              {showcase.data ? (
                <PortfolioDemo data={showcase.data} />
              ) : (
                <ShimmerBlock className="min-h-72 w-full flex-1" />
              )}
            </Tile>
          </Reveal>
          <Reveal delay={0.08} amount={0.15}>
            <Tile
              title="Aklınızdaki Fiyat Gelince"
              body="Hedefi siz koyun, hisse oraya ulaşınca bildirim kutunuza düşsün."
              className="h-full"
            >
              <AlertDemo />
            </Tile>
          </Reveal>
          <Reveal delay={0.16} amount={0.15}>
            <Tile
              title="Keşkenizi Paylaşın"
              body="Sonucu bir bağlantıyla gönderin; karşınızdaki hesap açmadan görsün."
              className="h-full"
            >
              {showcase.data?.pairs[0] ? (
                <ShareDemo data={showcase.data} />
              ) : (
                <ShimmerBlock className="h-32 w-full" />
              )}
            </Tile>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Tile({
  title,
  body,
  children,
  className,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      data-spotlight=""
      className={cn(
        'flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 transition-colors duration-500 hover:border-primary/30 sm:p-7',
        className
      )}
    >
      <h3 className="display-sm text-xl leading-tight sm:text-2xl">{title}</h3>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">{body}</p>
      <div className="mt-6 flex flex-1 flex-col justify-end">{children}</div>
    </article>
  );
}

function PortfolioDemo({ data }: { data: Showcase }) {
  const { race } = data;
  const alternatives = race.assets.filter(
    (asset) => !EXAMPLE.includes(asset.symbol as (typeof EXAMPLE)[number])
  );
  const [picked, setPicked] = useState(() =>
    alternatives.some((asset) => asset.symbol === 'GC=F') ? 'GC=F' : alternatives[0]?.symbol
  );

  const mine = useMemo(() => {
    const legs = race.assets.filter((asset) =>
      EXAMPLE.includes(asset.symbol as (typeof EXAMPLE)[number])
    );
    return race.dates.map((_, index) => legs.reduce((sum, leg) => sum + leg.values[index], 0));
  }, [race]);
  const other = useMemo(
    () =>
      (alternatives.find((asset) => asset.symbol === picked)?.values ?? []).map(
        (value) => value * EXAMPLE.length
      ),
    [alternatives, picked]
  );

  const box = { width: 600, height: 220, pad: 6 };
  const extent = extentOf(mine, [0], ...alternatives.map((asset) => asset.values));
  const minePoints = toPoints(mine, box, extent);
  const otherPoints = toPoints(other, box, extent);
  const mineEnd = mine[mine.length - 1] ?? 0;
  const otherEnd = other[other.length - 1] ?? 0;
  const pickedName = alternatives.find((asset) => asset.symbol === picked)?.name ?? '';

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">
            Örnek portföy: Türk Hava Yolları ve NVIDIA, {formatWholeLira(data.amount)}
            &apos;şer, 5 yıl önce
          </p>
          <p className="display mt-2 text-3xl sm:text-4xl">
            <AnimatedNumber value={mineEnd} format="currency" startOnView />
          </p>
        </div>
        <Segmented
          label="Karşılaştırma"
          value={picked}
          options={alternatives.map((asset) => ({
            value: asset.symbol,
            label: asset.name,
          }))}
          onChange={setPicked}
        />
      </div>

      <svg
        viewBox={`0 0 ${box.width} ${box.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="mt-6 min-h-44 w-full flex-1 overflow-visible"
      >
        <defs>
          <linearGradient id="bento-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" className="[stop-color:hsl(var(--primary)/0.3)]" />
            <stop offset="100%" className="[stop-color:hsl(var(--primary)/0)]" />
          </linearGradient>
        </defs>
        <path
          d={`${linePath(minePoints)}L${box.width} ${box.height}L0 ${box.height}Z`}
          fill="url(#bento-fill)"
        />
        <path
          d={linePath(minePoints)}
          fill="none"
          className="stroke-primary"
          strokeWidth="2.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={linePath(otherPoints)}
          fill="none"
          // `d` is animatable in CSS, so the dashed line glides between picks.
          style={
            {
              transition: 'd 0.7s var(--ease-brand)',
              d: `path("${linePath(otherPoints)}")`,
            } as React.CSSProperties
          }
          className="stroke-secondary"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <p className="mt-5 border-t border-border pt-4 text-sm" role="status">
        Aynı parayı <span className="font-semibold text-secondary">{pickedName}</span> için
        ayırsaydınız{' '}
        <span className="font-semibold" data-numeric="">
          {formatCurrency(otherEnd)}
        </span>{' '}
        olurdu: {formatCurrency(Math.abs(otherEnd - mineEnd))}{' '}
        {otherEnd > mineEnd ? 'daha fazla' : 'daha az'}.
      </p>
    </>
  );
}

/** A round target about 8% above today, the kind people actually set. */
function targetAbove(price: number): number {
  const step = price >= 100 ? 10 : price >= 10 ? 1 : 0.1;
  return Math.ceil((price * 1.08) / step) * step;
}

function AlertDemo() {
  const market = useMarketOverview();
  const { data: sparks } = useSparks(['THYAO.IS']);
  const quote = market.data?.quotes.find((item) => item.symbol === 'THYAO.IS');
  if (!quote || quote.price <= 0) return <ShimmerBlock className="h-32 w-full" />;

  const target = targetAbove(quote.price);
  return (
    <div className="relative">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium">
          <BellRing className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          THYAO {formatPrice(target)} olunca
        </span>
        <span className="text-muted-foreground" data-numeric="">
          Şimdi {formatPrice(quote.price)}
        </span>
      </div>
      <TargetChart values={sparkFor(sparks, 'THYAO.IS')} price={quote.price} target={target} />
    </div>
  );
}

function ShareDemo({ data }: { data: Showcase }) {
  const pair = data.pairs[0];
  const gap = pair.valuesB[pair.valuesB.length - 1] - pair.valuesA[pair.valuesA.length - 1];
  return (
    <div className="ml-auto w-full max-w-xs overflow-hidden rounded-2xl rounded-br-md border border-border bg-surface-raised">
      <DuelLine valuesA={pair.valuesA} valuesB={pair.valuesB} className="h-16" />
      <div className="border-t border-border px-4 py-3">
        <p className="text-sm font-semibold leading-snug">
          {pair.nameB} alsaydım {formatWholeLira(Math.abs(gap))} {gap >= 0 ? 'fazlam' : 'eksiğim'}{' '}
          olurdu
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link2 className="h-3 w-3" aria-hidden="true" />
          keskealsaydim.vercel.app
        </p>
      </div>
    </div>
  );
}
