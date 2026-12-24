import { SectionHeading } from '@/components/fx/SectionHeading';
import { ShimmerBlock } from '@/components/ui/skeleton';
import { PairScene, SUNS } from '@/components/compare/PairScene';
import { useShowcase } from '@/hooks/useQueries';
import { cn } from '@/lib/utils';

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
      <div className="mx-auto w-full max-w-[90rem] px-4 py-20 sm:px-8 sm:py-32 md:pb-52 lg:px-12">
        <SectionHeading
          align="left"
          title="Ya Diğerini Alsaydınız?"
          description="Sık sorulan dört ikili ve gerçek sonuçları. Birine dokunun, yukarıdaki cümleye yazılsın."
        />

        <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2 md:gap-y-20">
          {showcase.data
            ? pairs.map((pair, index) => (
                <li
                  key={`${pair.symbolA}-${pair.symbolB}`}
                  className={cn(index % 2 === 1 && 'md:translate-y-20')}
                >
                  <PairScene
                    pair={pair}
                    amount={showcase.data.amount}
                    sun={SUNS[index]}
                    hint="Yukarıdaki cümlede aç"
                    onPick={() => onPick({ a: pair.symbolA, b: pair.symbolB, years: pair.years })}
                  />
                </li>
              ))
            : SUNS.map((_, index) => (
                <li key={index}>
                  <ShimmerBlock className="aspect-[16/10] w-full rounded-[2rem]" />
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}
