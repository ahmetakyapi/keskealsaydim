// Goes into lib/wish.ts, below `gapOf`. `verdictOf` and `gapWords` then use
// `sameResult` too, so the limit is written once.
import { gapOf } from './wish';

const SAME = 0.01; // already there

/** Two results this close are called the same. */
export const sameResult = (a: number, b: number): boolean =>
  Math.abs(gapOf(a, b)) < SAME * Math.max(a, b, 1);

export type Mood = 'wish' | 'glad';

/** "Keşke" or "İyi ki". While the two are the same the sentence stays as it was. */
export function moodOf(a: number, b: number, previous: Mood): Mood {
  if (sameResult(a, b)) return previous;
  return b > a ? 'wish' : 'glad';
}
