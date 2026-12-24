/**
 * One wish, every day. A comparison answers for one buying day and one selling
 * day; here every day is tried against every later one, so the answer says how
 * often the other share was the better idea and not only that it was once.
 */

/**
 * How the second share stands against the first, day by day. Between any two
 * days it did better exactly when this number grew.
 */
export function ratioOf(first: number[], second: number[]): number[] {
  return second.map((value, day) => (first[day] > 0 ? value / first[day] : 0));
}

/**
 * Evenly spread days, first and last included: the pattern has a few dozen
 * rows, and hundreds of days would only make it noise.
 */
export function pickDays(count: number, most: number): number[] {
  if (count <= most) return Array.from({ length: count }, (_, day) => day);
  return Array.from({ length: most }, (_, i) => Math.round((i * (count - 1)) / (most - 1)));
}

/** Closer than this, two results are the same money. */
const SAME = 1e-9;

/**
 * Of 100 pairs of a buying and a later selling day, how many the second share
 * won. 0 and 100 are promises: they are said only when there is no exception.
 */
export function rightOf100(ratio: number[]): number {
  let [won, all] = [0, 0];
  for (let buy = 0; buy < ratio.length; buy += 1)
    for (let sell = buy + 1; sell < ratio.length; sell += 1) {
      const lead = ratio[sell] - ratio[buy];
      all += 1;
      // Money that ends the same is nobody's win; it counts half to each.
      if (Math.abs(lead) <= SAME * ratio[buy]) won += 0.5;
      else if (lead > 0) won += 1;
    }
  if (all === 0) return 50;
  if (won === 0 || won === all) return won === 0 ? 0 : 100;
  return Math.min(99, Math.max(1, Math.round((won / all) * 100)));
}

/** From here on a lead is drawn in the second and in the third step. */
export type Steps = [number, number];

const CALM: Steps = [0.1, 0.5];

const gainOf = (from: number, to: number) => {
  const [low, high] = from < to ? [from, to] : [to, from];
  return low > 0 ? high / low - 1 : 0;
};

/**
 * %10 and %50 for an ordinary pair, so a calm pair looks calm. Where most
 * windows end far beyond that the steps move out with them, or the whole
 * picture would be one colour.
 */
export function leadSteps(ratio: number[]): Steps {
  const gains: number[] = [];
  for (let buy = 0; buy < ratio.length; buy += 1)
    for (let sell = buy + 1; sell < ratio.length; sell += 1)
      gains.push(gainOf(ratio[buy], ratio[sell]));
  if (gains.length === 0) return CALM;
  gains.sort((one, two) => one - two);
  const strong = Math.max(CALM[1], 0.4 * gains[Math.floor((gains.length - 1) * 0.8)]);
  return [strong / 5, strong];
}

/** 1, 2 or 3 where the second share did better between two days, −1 … −3 where the first did. */
export function toneOf(ratio: number[], buy: number, sell: number, [second, third]: Steps): number {
  const gain = gainOf(ratio[buy], ratio[sell]);
  const step = gain > third ? 3 : gain > second ? 2 : 1;
  return ratio[sell] > ratio[buy] ? step : -step;
}

/**
 * The period told from the side that won it: a good choice is not a failed
 * regret, so "%30 Haklı" of a wish is said as "%70 Haklı" of what was bought.
 */
export function sideOf(right: number, won: 'a' | 'b'): number {
  return won === 'b' ? right : 100 - right;
}

/** What the same money becomes when it goes in on one day and out on another. */
export function moneyBetween(values: number[], buy: number, sell: number, amount: number): number {
  return values[buy] > 0 ? (values[sell] / values[buy]) * amount : amount;
}
