/**
 * Price histories as land. A ridge is a fixed number of heights, each a
 * fraction of the scene measured from its bottom edge, so any two ridges can
 * be blended into one another. Pure maths; the drawing is in components/scene.
 */
import { extentOf, sampleAt } from '@/lib/spark';

/** Columns per ridge: also the width of the texture the shader reads. */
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
 * inflation would otherwise leave a plain with one cliff at its right end.
 */
export function farRidge(values: number[], base: number, relief: number): Ridge {
  const logs = values.map((value) => Math.log(Math.max(value, 1e-6)));
  const { min, max } = extentOf(logs);
  const span = max - min || 1;
  const ridge = new Float32Array(COLUMNS);
  for (let i = 0; i < COLUMNS; i += 1) {
    ridge[i] = base + ((sampleAt(logs, i / (COLUMNS - 1)) - min) / span) * relief;
  }
  return ridge;
}

/** Writes the blend of two ridges into `out`. */
export function blendRidge(from: Ridge, to: Ridge, t: number, out: Ridge): void {
  for (let i = 0; i < COLUMNS; i += 1) out[i] = from[i] + (to[i] - from[i]) * t;
}

/** SVG path of a ridge up to `today`, in a 1000 × 1000 box with y downwards. */
export function ridgeLine(ridge: Ridge, today: number): string {
  const last = today * (COLUMNS - 1);
  let d = '';
  for (let i = 0; i <= Math.floor(last); i += 1) {
    d += `${i ? 'L' : 'M'}${((i / (COLUMNS - 1)) * 1000).toFixed(1)} ${((1 - ridge[i]) * 1000).toFixed(1)}`;
  }
  const end = ridge[Math.min(COLUMNS - 1, Math.round(last))];
  return `${d}L${(today * 1000).toFixed(1)} ${((1 - end) * 1000).toFixed(1)}`;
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
