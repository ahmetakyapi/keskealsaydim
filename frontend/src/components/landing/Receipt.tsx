import { Reveal, RevealGroup, RevealItem } from '@/components/Motion';
import { SectionHeading } from '@/components/fx/SectionHeading';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { useDemoComparison } from '@/hooks/useQueries';
import { legPrice } from '@/lib/compare';
import {
  formatCurrency,
  formatLongDate,
  formatNumber,
  formatPercentValue,
  formatQuantity,
} from '@/lib/utils';

const PRINCIPLES = [
  {
    title: 'O Günün Kuru',
    body: 'Dolar fiyatları her işlem gününün kendi kuruyla çevrilir. Bugünkü kurla toptan çevirmek, geçmişteki getiriyi olduğundan büyük gösterir.',
  },
  {
    title: 'Temettü ve Bölünme Dahil',
    body: 'Düzeltilmiş kapanış kullanılır; bölünen ya da temettü dağıtan hisse grafikte düşmüş gibi görünmez.',
  },
  {
    title: 'Yolun Kendisi de Görünür',
    body: 'Sadece sonuç değil, arada yaşanan en sert düşüş ve dalgalanma da hesaplanır. Bazı keşkeler dayanması zor yollardır.',
  },
] as const;

/**
 * The arithmetic, shown as a till receipt for one real purchase. The numbers
 * are the compare endpoint's own answer for the THYAO / NVDA preset, so this
 * also warms the cache the hero uses for it.
 */
export function Receipt({ id }: { id: string }) {
  const demo = useDemoComparison('THYAO', 'NVDA', 3, 10_000);
  const leg = demo.data?.result.symbolB;

  const lines =
    demo.data && leg && leg.startRate && leg.endRate
      ? [
          { label: 'Yatırılan', value: formatCurrency(demo.data.amount) },
          {
            label: 'O günkü fiyat',
            value: legPrice(leg.startPrice, leg.startRate, leg.currency),
          },
          { label: 'O günün kuru', value: formatCurrency(leg.startRate) },
          { label: 'Alınan adet', value: formatQuantity(leg.quantity) },
          {
            label: 'Bugünkü fiyat',
            value: legPrice(leg.endPrice, leg.endRate, leg.currency),
          },
          { label: 'Bugünkü kur', value: formatCurrency(leg.endRate) },
          {
            label: 'En sert düşüş',
            value: formatPercentValue(leg.maxDrawdown),
          },
        ]
      : null;

  return (
    <section id={id} className="scroll-anchor relative">
      <div className="mx-auto grid w-full max-w-7xl gap-14 px-4 py-20 sm:py-28 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-24">
        <div>
          <SectionHeading align="left" title="Hesap Ortada" />
          <RevealGroup className="max-w-xl space-y-7" stagger={0.1}>
            {PRINCIPLES.map((item) => (
              <RevealItem key={item.title}>
                <h3 className="display-sm text-lg">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {item.body}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>

        {!demo.isError && (
          <Reveal className="mx-auto w-full max-w-md drop-shadow-xl" amount={0.3}>
            <div className="receipt rotate-1 bg-surface-overlay px-7 pb-10 pt-8 transition-transform duration-700 hover:rotate-0">
              {lines && demo.data && leg ? (
                <>
                  <p className="display-sm text-xl">10.000 liralık NVIDIA</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatLongDate(demo.data.startDate)} alışı
                  </p>
                  <dl className="mt-6 space-y-2.5 border-t border-dashed border-border pt-5 text-sm">
                    {lines.map((line) => (
                      <div key={line.label} className="flex items-baseline gap-2">
                        <dt className="text-muted-foreground">{line.label}</dt>
                        <span
                          aria-hidden="true"
                          className="min-w-4 flex-1 border-b border-dotted border-muted-foreground/40"
                        />
                        <dd className="font-medium" data-numeric="">
                          {line.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-6 border-t border-dashed border-border pt-5">
                    <p className="text-sm text-muted-foreground">Bugün eder</p>
                    <p className="display mt-1 text-4xl text-primary" data-numeric="">
                      {formatCurrency(leg.endValue)}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatNumber(demo.data.result.metrics.tradingDays, 0)} işlem gününün
                      kapanışıyla
                    </p>
                  </div>
                </>
              ) : (
                <ShimmerBlock className="h-96 w-full" />
              )}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
