/**
 * Geometry of `LandMark`, a month of closes as a small piece of land. Kept
 * pure so that scale and shape can be tested without a DOM.
 */

/** The heights a list of months shares, as shares of each month's first close. */
export interface MonthScale {
  min: number;
  max: number;
}

/** A month that moved less than this looks as quiet as it was. */
const LEAST_SPAN = 0.08;

/** More corners than this read as noise at the size of a list row. */
const CORNERS = 11;

const isMonth = (month?: number[] | null): month is number[] =>
  !!month && month.length > 1 && month[0] > 0;

/** One scale for all rows of a list, so that their months compare by eye. */
export function monthScale(months: ReadonlyArray<number[] | null | undefined>): MonthScale {
  let min = 1;
  let max = 1;
  for (const month of months) {
    if (!isMonth(month)) continue;
    for (const close of month) {
      min = Math.min(min, close / month[0]);
      max = Math.max(max, close / month[0]);
    }
  }
  const missing = Math.max(0, LEAST_SPAN - (max - min)) / 2;
  return { min: min - missing, max: max + missing };
}

type Point = [x: number, y: number];

/** Drops the corner that changes the outline least until few enough are left. */
function calm(points: Point[]): Point[] {
  const kept = [...points];
  const weight = (index: number) => {
    const [a, b, c] = [kept[index - 1], kept[index], kept[index + 1]];
    return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
  };
  while (kept.length > CORNERS) {
    let least = 1;
    for (let index = 2; index < kept.length - 1; index++)
      if (weight(index) < weight(least)) least = index;
    kept.splice(least, 1);
  }
  return kept;
}

/**
 * The month's outline in a box, `y` counted from the top. `foot` is the land
 * left under the lowest point, `head` the room above the highest. Empty when
 * there is no month to draw.
 */
export function monthOutline(
  month: number[] | null | undefined,
  scale: MonthScale,
  { width, height, foot, head }: { width: number; height: number; foot: number; head: number }
): Point[] {
  if (!isMonth(month)) return [];
  const share = (close: number) =>
    Math.min(1, Math.max(0, (close / month[0] - scale.min) / (scale.max - scale.min)));
  return calm(
    month.map((close, index) => [
      (index / (month.length - 1)) * width,
      height - foot - share(close) * (height - foot - head),
    ])
  );
}
