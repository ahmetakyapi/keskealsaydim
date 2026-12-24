import { SectionHeading } from '@/components/fx/SectionHeading';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { PairRow } from '@/components/compare/PairRow';
import { useShowcase } from '@/hooks/useQueries';

/**
 * Well-known "what if" pairs with their real outcome. Picking one writes
 * it into the hero's sentence, so a visitor gets the
 * full result without meeting a sign-up wall first.
 */
export function PopularComparisons({
  onPick,
}: {
  onPick: (pick: { a: string; b: string; years: number }) => void;
}) {
  const showcase = useShowcase();
  const pairs = (showcase.data?.pairs ?? []).slice(0, 4);
  if (showcase.isError || (showcase.isSuccess && pairs.length === 0)) return null;

  return (
    <section className="relative">
      <div className="mx-auto w-full max-w-6xl py-20 sm:px-4 sm:py-28">
        <SectionHeading
          align="left"
          className="px-4 sm:px-0"
          title="Ya Diğerini Alsaydınız?"
          description="Sık sorulan dört ikili ve gerçek sonuçları. Birine dokunun, yukarıdaki cümleye yazılsın."
        />

        <ul className="border-b border-border">
          {showcase.data
            ? pairs.map((pair) => (
                <li key={`${pair.symbolA}-${pair.symbolB}`}>
                  <PairRow
                    pair={pair}
                    amount={showcase.data.amount}
                    hint="Yukarıdaki cümlede aç"
                    onPick={() => onPick({ a: pair.symbolA, b: pair.symbolB, years: pair.years })}
                  />
                </li>
              ))
            : Array.from({ length: 4 }, (_, index) => (
                <li key={index} className="border-t border-border py-6">
                  <ShimmerBlock className="h-14 w-full" />
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}
