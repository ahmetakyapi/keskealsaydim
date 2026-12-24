import { useMemo, useState } from 'react';
import { BellRing, Link2 } from 'lucide-react';
import { Reveal } from '@/components/Motion';
import { SectionHeading } from '@/components/fx/SectionHeading';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { Segmented } from '@/components/ui/segmented';
import { TargetChart } from '@/components/ui/target-chart';
import { DuelLine } from '@/components/ui/sparkline';
import { useMarketOverview, useShowcase, useSparks } from '@/hooks/useQueries';
import { RidgeChart } from '@/components/scene/RidgeChart';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { sparkFor } from '@/lib/spark';
import { cn, formatPrice, formatWholeLira } from '@/lib/utils';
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
      <div className="mx-auto w-full max-w-[90rem] px-4 py-20 sm:px-8 sm:py-32 lg:px-12">
        <SectionHeading
          align="left"
          title="Aldıklarınız İçin de Aynı Soru"
          description="Hesabınıza yatırımlarınızı ekleyin; uygulama her gün sizin yerinize sorsun."
        />

        <div className="grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
          <Reveal className="lg:col-span-2 lg:row-span-2" amount={0.15}>
            {showcase.data ? (
              <PortfolioDemo data={showcase.data} />
            ) : (
              <ShimmerBlock className="h-full min-h-[40rem] w-full rounded-[2rem]" />
            )}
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
        'flex flex-col overflow-hidden rounded-[2rem] bg-card p-6 ring-1 ring-inset ring-border sm:p-8',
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
  const wide = useMediaQuery('(min-width: 640px)');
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

  const mineEnd = mine[mine.length - 1] ?? 0;
  const otherEnd = other[other.length - 1] ?? 0;
  const pickedName = alternatives.find((asset) => asset.symbol === picked)?.name ?? '';

  return (
    <article className="h-full">
      <RidgeChart
        dates={race.dates}
        a={mine}
        b={other}
        nameA="Portföy"
        nameB={pickedName}
        plot={
          wide ? { today: 0.8, top: 0.5, floor: 0.15 } : { today: 0.68, top: 0.38, floor: 0.15 }
        }
        sun={wide ? [0.86, 0.62] : [0.84, 0.5]}
        className="h-full min-h-[42rem] overflow-hidden rounded-[2rem] bg-card ring-1 ring-inset ring-border"
      >
        <div className="pointer-events-none relative p-6 sm:p-8 [&_button]:pointer-events-auto">
          <h3 className="display text-[clamp(1.75rem,3.2vw,3rem)]">Portföyünüz mü Altın mı?</h3>
          <p className="mt-3 max-w-lg text-foreground/80">
            Her alışınızı aynı gün, aynı tutarla dolara, altına ya da BIST 100&apos;e yapmış gibi
            hesaplar.
          </p>
          <div className="mt-5">
            <Segmented
              label="Karşılaştırma"
              value={picked}
              options={alternatives.map((asset) => ({ value: asset.symbol, label: asset.name }))}
              onChange={setPicked}
            />
          </div>
          <p className="mt-4 max-w-sm text-sm text-foreground/80" role="status">
            {formatWholeLira(data.amount)}&apos;şer Türk Hava Yolları ve NVIDIA. {pickedName}{' '}
            alsaydınız{' '}
            <span className="font-semibold text-foreground" data-numeric="">
              {formatWholeLira(Math.abs(otherEnd - mineEnd))}
            </span>{' '}
            {otherEnd > mineEnd ? 'daha fazlanız' : 'daha azınız'} olurdu.
          </p>
        </div>
      </RidgeChart>
    </article>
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
          <BellRing className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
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
