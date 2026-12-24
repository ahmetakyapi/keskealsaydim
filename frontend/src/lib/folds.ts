/**
 * Cuts a ridge into the peaks a mountain is made of. Every peak stands on the
 * saddle where it would join a higher one; how far it stands out from there
 * says how large its two faces are. A small wiggle of the price is a small
 * fold, the great climb a great one, and a fold that appears during a morph
 * starts from nothing.
 */
import { COLUMNS, type Ridge } from '@/lib/ridge';

export interface Fold {
  /** Column of the peak. */
  at: number;
  /** Where the crest falls to the saddle's height, left and right; fractional. */
  from: number;
  to: number;
  /** Height of the saddle. */
  floor: number;
  /** Height of the peak above it. */
  rise: number;
}

const root = new Int16Array(COLUMNS);
const peak = new Int16Array(COLUMNS);
const first = new Int16Array(COLUMNS);
const last = new Int16Array(COLUMNS);

const find = (i: number) => {
  let at = i;
  while (root[at] !== at) {
    root[at] = root[root[at]];
    at = root[at];
  }
  return at;
};

/** Column where the crest passes `height` between two neighbours. */
function crossing(ridge: Ridge, inside: number, outside: number, height: number): number {
  if (outside < 0 || outside >= COLUMNS) return inside;
  const drop = ridge[inside] - ridge[outside];
  return drop > 0
    ? inside + (outside - inside) * Math.min(1, (ridge[inside] - height) / drop)
    : inside;
}

/** All peaks that rise at least `least` above their saddle, largest first. */
export function foldsOf(ridge: Ridge, least: number): Fold[] {
  const order = Array.from({ length: COLUMNS }, (_, i) => i).sort(
    (one, two) => ridge[two] - ridge[one] || one - two
  );
  const folds: Fold[] = [];
  root.fill(-1);
  // The sea level sinks: land appears at the peaks and joins up at saddles.
  for (const i of order) {
    root[i] = i;
    peak[i] = i;
    first[i] = i;
    last[i] = i;
    for (const side of [i - 1, i + 1]) {
      if (side < 0 || side >= COLUMNS || root[side] < 0) continue;
      let lower = find(i);
      let higher = find(side);
      if (ridge[peak[lower]] > ridge[peak[higher]]) [lower, higher] = [higher, lower];
      const rise = ridge[peak[lower]] - ridge[i];
      if (rise >= least && rise > 0)
        folds.push({
          at: peak[lower],
          from: crossing(ridge, first[lower], first[lower] - 1, ridge[i]),
          to: crossing(ridge, last[lower], last[lower] + 1, ridge[i]),
          floor: ridge[i],
          rise,
        });
      root[lower] = higher;
      first[higher] = Math.min(first[higher], first[lower]);
      last[higher] = Math.max(last[higher], last[lower]);
    }
  }
  // The highest peak has nothing to join: it stands on the ground.
  const top = order[0];
  folds.push({ at: top, from: 0, to: COLUMNS - 1, floor: 0, rise: ridge[top] });
  return folds.sort((one, two) => two.rise - one.rise);
}
