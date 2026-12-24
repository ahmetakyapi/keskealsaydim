/**
 * Geometry for the small charts drawn as plain SVG (no Recharts). Kept pure so
 * the scaling can be tested without a DOM.
 */

export interface Box {
  width: number;
  height: number;
  /** Space kept above and below the line so the stroke is not clipped. */
  pad?: number;
}

export interface Extent {
  min: number;
  max: number;
}

export function extentOf(...series: number[][]): Extent {
  let min = Infinity;
  let max = -Infinity;
  for (const values of series) {
    for (const value of values) {
      if (value < min) min = value;
      if (value > max) max = value;
    }
  }
  return Number.isFinite(min) ? { min, max } : { min: 0, max: 0 };
}

/** Points for one series in the box; a flat series sits on the middle line. */
export function toPoints(
  values: number[],
  { width, height, pad = 2 }: Box,
  extent: Extent = extentOf(values)
): Array<[number, number]> {
  if (values.length < 2) return [];
  const span = extent.max - extent.min;
  const inner = height - pad * 2;
  return values.map((value, index) => [
    (index / (values.length - 1)) * width,
    span === 0 ? height / 2 : pad + (1 - (value - extent.min) / span) * inner,
  ]);
}

export function linePath(points: Array<[number, number]>): string {
  return points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('');
}

export function areaPath(points: Array<[number, number]>, height: number): string {
  if (points.length === 0) return '';
  const last = points[points.length - 1];
  return `${linePath(points)}L${last[0].toFixed(1)} ${height}L${points[0][0].toFixed(1)} ${height}Z`;
}

/** Closes for a symbol, whichever form ("THYAO", "THYAO.IS") was requested. */
export function sparkFor(
  sparks: Record<string, number[]> | undefined,
  symbol: string
): number[] | undefined {
  if (!sparks) return undefined;
  const key = symbol.trim().toUpperCase();
  return sparks[key] ?? sparks[key.replace(/\.IS$/, '')] ?? sparks[`${key}.IS`];
}

/** Position in a series at a 0–1 progress, interpolated between samples. */
export function sampleAt(values: number[], progress: number): number {
  if (values.length === 0) return 0;
  const position = Math.min(1, Math.max(0, progress)) * (values.length - 1);
  const index = Math.floor(position);
  const next = values[Math.min(index + 1, values.length - 1)];
  return values[index] + (next - values[index]) * (position - index);
}
