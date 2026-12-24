/**
 * Price histories as land. A ridge is a fixed number of heights, each a
 * fraction of the scene measured from its bottom edge, so any two ridges can
 * be blended into one another. Pure maths; the drawing is in components/scene.
 */
import { extentOf, sampleAt } from '@/lib/spark';

/** Columns per ridge. Enough for a wide screen, few enough to blend every frame. */
export const COLUMNS = 256;

export type Ridge = Float32Array;

export interface Plot {
  /** Where the data ends (today), as a fraction of the width. */
  today: number;
  /** Heights of the highest and the lowest value. */
  top: number;
  floor: number;
}

/** Flat ground at one height: what a ridge rises from. */
export const flatRidge = (height = 0): Ridge => new Float32Array(COLUMNS).fill(height);

/** Maps money to a height; the axis labels and the land share it. */
export function heightScale(series: number[][], plot: Plot): (value: number) => number {
  const { min, max } = extentOf(...series);
  const span = max - min;
  if (!(span > 0)) return () => (plot.top + plot.floor) / 2;
  return (value) => plot.floor + ((value - min) / span) * (plot.top - plot.floor);
}

/**
 * A series as a ridge. It fills the width up to `today`; past it there is no
 * data, so the last height is held and the scene cuts it off.
 */
export function chartRidge(
  values: number[],
  heightOf: (value: number) => number,
  today: number
): Ridge {
  const ridge = new Float32Array(COLUMNS);
  for (let i = 0; i < COLUMNS; i += 1) {
    const x = i / (COLUMNS - 1);
    ridge[i] = heightOf(sampleAt(values, today > 0 ? x / today : 1));
  }
  return ridge;
}

/**
 * A far ridge: only its shape matters. Log scale, because five years of
 * inflation would otherwise leave a plain with one cliff at its right end, and
 * eased over a few columns, because a price that stands still for a month is a
 * step and not a mountain.
 */
export function farRidge(values: number[], base: number, relief: number): Ridge {
  const logs = values.map((value) => Math.log(Math.max(value, 1e-6)));
  const { min, max } = extentOf(logs);
  const span = max - min || 1;
  const reach = 5 / (COLUMNS - 1);
  const ridge = new Float32Array(COLUMNS);
  for (let i = 0; i < COLUMNS; i += 1) {
    const x = i / (COLUMNS - 1);
    const eased =
      sampleAt(logs, x) * 0.4 + (sampleAt(logs, x - reach) + sampleAt(logs, x + reach)) * 0.3;
    ridge[i] = base + ((eased - min) / span) * relief;
  }
  return ridge;
}

/**
 * Two ridges a hair apart would tangle into crumbs of each other's colour.
 * Where they are closer than `touch` the second lies on the first; from there
 * the distance grows back to its real size.
 */
export function besides(first: Ridge, second: Ridge, touch: number): Ridge {
  const out = new Float32Array(COLUMNS);
  for (let i = 0; i < COLUMNS; i += 1) {
    const gap = second[i] - first[i];
    const size = Math.abs(gap);
    out[i] =
      size <= touch
        ? first[i]
        : size < touch * 3
          ? first[i] + Math.sign(gap) * (size - touch) * 1.5
          : second[i];
  }
  return out;
}

/** Writes the blend of two ridges into `out`. */
export function blendRidge(from: Ridge, to: Ridge, t: number, out: Ridge): Ridge {
  for (let i = 0; i < COLUMNS; i += 1) out[i] = from[i] + (to[i] - from[i]) * t;
  return out;
}

/** Keeps two end labels readable when the values finish close together. */
export function spreadLabels(a: number, b: number, gap: number): [number, number] {
  const missing = gap - Math.abs(a - b);
  if (missing <= 0) return [a, b];
  return a >= b ? [a + missing / 2, b - missing / 2] : [a - missing / 2, b + missing / 2];
}

/**
 * The same for any number of labels: keeps their order and pushes neighbours
 * apart until each has `gap`, then recentres every pushed group on its lines.
 */
export function stackLabels(wanted: number[], gap: number): number[] {
  const groups: Array<{ items: number[]; centre: number }> = [];
  const order = wanted.map((_, index) => index).sort((a, b) => wanted[a] - wanted[b]);
  const half = (group: { items: number[] }) => ((group.items.length - 1) * gap) / 2;
  for (const index of order) {
    let group = { items: [index], centre: wanted[index] };
    let before = groups[groups.length - 1];
    while (before && group.centre - half(group) - (before.centre + half(before)) < gap) {
      groups.pop();
      const items = [...before.items, ...group.items];
      group = { items, centre: items.reduce((sum, i) => sum + wanted[i], 0) / items.length };
      before = groups[groups.length - 1];
    }
    groups.push(group);
  }
  const out = [...wanted];
  for (const group of groups)
    group.items.forEach((index, i) => {
      out[index] = group.centre - half(group) + i * gap;
    });
  return out;
}
