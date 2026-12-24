import { RevealGroup, RevealItem } from '@/components/Motion';
import { SectionHeading } from '@/components/fx/SectionHeading';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { PairCard } from '@/components/compare/PairCard';
import { useShowcase } from '@/hooks/useQueries';

/**
 * Well-known "what if" pairs with their real outcome on the card. Picking one
 * loads it into the live demo at the top of the page, so a visitor gets the
 * full result without meeting a sign-up wall first.
 */
export function PopularComparisons({
  onPick,
}: {
  onPick: (pick: { a: string; b: string; years: number }) => void;
}) {
  const showcase = useShowcase();
  const pairs = showcase.data?.pairs ?? [];
  if (showcase.isError || (showcase.isSuccess && pairs.length === 0)) return null;

  return (
    <section className="relative">
      <div className="mx-auto w-full max-w-7xl py-20 sm:px-4 sm:py-28">
        <SectionHeading
          align="left"
          className="px-4 sm:px-0"
          title="Ya Diğerini Alsaydınız?"
          description="Sık sorulan altı ikili ve gerçek sonuçları. Birine dokunun, ayrıntısı canlı denemede açılsın."
        />

        <RevealGroup
          // A swipeable row on phones: six stacked charts would be a long,
          // samey scroll.
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3"
          stagger={0.06}
          amount={0.05}
        >
          {showcase.data
            ? pairs.map((pair) => (
                <RevealItem
                  key={`${pair.symbolA}-${pair.symbolB}`}
                  className="w-[82vw] shrink-0 snap-center sm:w-auto"
                >
                  <PairCard
                    pair={pair}
                    amount={showcase.data.amount}
                    hint="Canlı denemede aç"
                    onPick={() =>
                      onPick({
                        a: pair.symbolA,
                        b: pair.symbolB,
                        years: pair.years,
                      })
                    }
                  />
                </RevealItem>
              ))
            : Array.from({ length: 6 }, (_, index) => (
                <ShimmerBlock
                  key={index}
                  className="h-72 w-[82vw] shrink-0 rounded-3xl sm:w-auto"
                />
              ))}
        </RevealGroup>
      </div>
    </section>
  );
}
