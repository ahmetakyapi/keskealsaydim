/**
 * One piece of land, drawn as folded paper in clear light. Every peak has a
 * face towards the sun and one away from it; long quiet folds run from the
 * main peaks down to the ground, so a wide slope is rock and not one flat
 * colour. Plain shapes with hard edges: no blur, no mist, no texture.
 */
import { foldsOf, type Fold } from '@/lib/folds';
import { labToCss, mixLab, type Lab } from '@/lib/oklab';
import { COLUMNS, type Ridge } from '@/lib/ridge';

/** A colour at the crest and one at the foot. */
export type Face = [Lab, Lab];

export interface Land {
  heights: Ridge;
  /** Canvas pixels of a column and of a height. */
  xOf: (column: number) => number;
  yOf: (height: number) => number;
  /** What is visible, in canvas pixels. The land stands on `ground`. */
  left: number;
  right: number;
  ground: number;
  /** Where the light stands, and how far from it a face is fully lit or shaded. */
  sunX: number;
  reach: number;
  lit: Face;
  shade: Face;
  /** Canvas pixels per CSS pixel. */
  scale: number;
}

/** All in CSS pixels. Folds smaller than this are left to the line. */
const LEAST = 2.5;
/** Long folds stand at least and at most this far apart. */
const RIB_LEAST = 104;
const RIB_MOST = 230;
/** Narrower than this a face is a strip, not a slope. */
const STRIP = 22;
/** How much a long fold shows on an open slope, and on one in the shade. */
const RIB = 0.36;
const RIB_LIT = 0.46;
const STOPS = 5;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

/** A repeatable 0–1 number per peak, so its edges keep their shape. */
const chance = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

/** A vertical blend in OKLab; a canvas would mix the two ends to mud. */
export function gradient(
  context: CanvasRenderingContext2D,
  top: number,
  bottom: number,
  ...stops: Lab[]
): CanvasGradient {
  const paint = context.createLinearGradient(0, top, 0, Math.max(top + 1, bottom));
  const spans = stops.length - 1;
  for (let i = 0; i <= STOPS * spans; i += 1) {
    const at = i / STOPS;
    const span = Math.min(spans - 1, Math.floor(at));
    paint.addColorStop(at / spans, labToCss(mixLab(stops[span], stops[span + 1], at - span)));
  }
  return paint;
}

export const mixFace = (one: Face, two: Face, t: number): Face => [
  mixLab(one[0], two[0], t),
  mixLab(one[1], two[1], t),
];

/** The same colour in its own shadow. */
export const deeper = ([lightness, a, b]: Lab, by = 0.88): Lab => [lightness * by, a, b];

/** Height between two columns, so a moving end does not jump. */
export function heightAt(ridge: Ridge, column: number): number {
  const low = clamp(Math.floor(column), 0, COLUMNS - 1);
  const high = Math.min(COLUMNS - 1, low + 1);
  return ridge[low] + (ridge[high] - ridge[low]) * (column - low);
}

/** Where one fold sits on the canvas. */
interface Shape {
  x: number;
  y: number;
  /** Saddle height, and the crest's two ends at that height. */
  floor: number;
  from: number;
  to: number;
  tip: [number, number];
  /** Turns of the middle edge, from the peak down. */
  edge: Array<[number, number]>;
}

function shapeOf(fold: Fold, lean: number, { xOf, yOf }: Land): Shape {
  const [x, from, to] = [xOf(fold.at), xOf(fold.from), xOf(fold.to)];
  const y = yOf(fold.floor + fold.rise);
  const floor = yOf(fold.floor);
  const width = to - from;
  const fall = (floor - y) * 1.2 + width * 0.52;
  const deep = floor - y + fall;
  // Broken rock, but never past its own sides.
  const inset = width * 0.3;
  const tip: [number, number] = [
    clamp(x + lean * deep, from + inset, Math.max(from + inset, to - inset)),
    floor + fall,
  ];
  const seed = fold.at + 1;
  const sway = Math.min(x - from, to - x, deep * 0.5) * 0.3 * (seed % 2 ? 1 : -1);
  const edge = (
    [
      [0.2 + chance(seed * 7) * 0.08, 0.5 + chance(seed * 3) * 0.5],
      [0.44 + chance(seed * 5) * 0.1, -0.35 - chance(seed * 11) * 0.5],
      [0.72 + chance(seed * 13) * 0.08, 0.25 + chance(seed * 17) * 0.3],
    ] as const
  ).map<[number, number]>(([t, offset]) => [
    x + (tip[0] - x) * t + offset * sway,
    y + (tip[1] - y) * t,
  ]);
  return { x, y, floor, from, to, tip, edge };
}

/** Half of a fold: along the crest, down the outer edge, back up the middle. */
function face(shape: Shape, fold: Fold, side: -1 | 1, { xOf, yOf, heights }: Land): Path2D {
  const path = new Path2D();
  const { x, y, floor, tip, edge } = shape;
  const end = side < 0 ? fold.from : fold.to;
  const corner = side < 0 ? shape.from : shape.to;
  path.moveTo(x, y);
  for (let i = fold.at + side; side * (end - i) >= 0; i += side)
    path.lineTo(xOf(i), yOf(heights[i]));
  path.lineTo(corner, floor);
  // The outer edge turns once: inwards on a spike, so it tapers like broken
  // stone, outwards on a wide slope, so it stays steep.
  const turn = 0.34 + chance(fold.at + side * 0.5) * 0.2;
  const wide = clamp((shape.to - shape.from) / (tip[1] - y) - 0.7);
  path.lineTo(
    corner + (tip[0] - corner) * (turn + 0.2 - wide * 0.38),
    floor + (tip[1] - floor) * turn
  );
  path.lineTo(tip[0], tip[1]);
  for (let i = edge.length - 1; i >= 0; i -= 1) path.lineTo(edge[i][0], edge[i][1]);
  path.closePath();
  return path;
}

/** The column between two others that stands out most from the line between them. */
function farthest(ridge: Ridge, from: number, to: number, side: -1 | 1): number {
  const [start, end] = [Math.round(from), Math.round(to)];
  const slope = (ridge[end] - ridge[start]) / Math.max(1, end - start);
  // Straight ground breaks in its middle.
  let best = Math.round((start + end) / 2);
  let most = 1e-4;
  for (let i = start; i <= end; i += 1) {
    const off = side * (ridge[i] - ridge[start] - slope * (i - start));
    if (off > most) [best, most] = [i, off];
  }
  return best;
}

/**
 * The peaks that carry the mountain: the most outstanding ones that keep a
 * distance from each other, and where they leave a long even slope, the places
 * where that slope bulges.
 */
function mainPeaks(
  ridge: Ridge,
  folds: Fold[],
  [from, to]: [number, number],
  least: number,
  most: number
): number[] {
  const kept: number[] = [];
  for (const { at } of folds)
    if (at > from && at < to && kept.every((other) => Math.abs(other - at) >= least)) kept.push(at);
  kept.sort((one, two) => one - two);

  const out: number[] = [];
  const stops = [from, ...kept, to];
  for (let i = 1; i < stops.length; i += 1) {
    const [start, gap] = [stops[i - 1], stops[i] - stops[i - 1]];
    const pieces = Math.ceil(gap / most);
    for (let k = 1; k < pieces; k += 1)
      out.push(
        farthest(ridge, start + (gap * (k - 0.3)) / pieces, start + (gap * (k + 0.3)) / pieces, 1)
      );
    if (i < stops.length - 1) out.push(stops[i]);
  }
  return out;
}

/** The outline from the ground up, along the crest and down again. */
export function outline({
  heights,
  xOf,
  yOf,
  ground,
}: Pick<Land, 'heights' | 'xOf' | 'yOf' | 'ground'>): Path2D {
  const path = new Path2D();
  path.moveTo(xOf(0) - 2, ground);
  path.lineTo(xOf(0) - 2, yOf(heights[0]));
  for (let i = 0; i < COLUMNS; i += 1) path.lineTo(xOf(i), yOf(heights[i]));
  path.lineTo(xOf(COLUMNS - 1) + 2, yOf(heights[COLUMNS - 1]));
  path.lineTo(xOf(COLUMNS - 1) + 2, ground);
  path.closePath();
  return path;
}

export function paintLand(context: CanvasRenderingContext2D, land: Land): void {
  const { heights, xOf, yOf, left, right, ground, sunX, reach, scale } = land;
  if (right - left < 1) return;
  let highest = 0;
  for (let i = 0; i < COLUMNS; i += 1) highest = Math.max(highest, heights[i]);
  const top = yOf(highest);

  context.save();
  context.beginPath();
  context.rect(left, top - 1, right - left, ground - top + 1);
  context.clip();
  context.clip(outline(land));
  const bright = gradient(context, top, ground, ...land.lit);
  const dark = gradient(context, top, ground, ...land.shade);
  context.fillStyle = bright;
  context.fillRect(left, top - 1, right - left, ground - top + 1);

  const columnOf = (COLUMNS - 1) / (xOf(COLUMNS - 1) - xOf(0));
  const seen: [number, number] = [
    clamp((left - xOf(0)) * columnOf, 0, COLUMNS - 1),
    clamp((right - xOf(0)) * columnOf, 0, COLUMNS - 1),
  ];
  const folds = foldsOf(heights, (LEAST * scale) / Math.max(1, yOf(0) - yOf(1)));
  const lightAt = (column: number) => {
    const away = sunX - xOf(column);
    return {
      side: away >= 0 ? (1 as const) : (-1 as const),
      // How flat the light falls, and how far the edges lean out of it.
      strength: Math.min(1, Math.abs(away) / (reach * 0.09)),
      lean: -clamp(away / (reach * 0.5), -1, 1) * 0.42,
    };
  };

  // The highest peak first: its two faces are the whole mountain's.
  const summit = lightAt(folds[0].at);
  const away = summit.side === 1 ? -1 : 1;
  context.fillStyle = dark;
  context.globalAlpha = summit.strength;
  context.fill(face(shapeOf(folds[0], summit.lean, land), folds[0], away, land));

  // Then the long folds: from a peak and the dip beside it down to the ground.
  const peaks = mainPeaks(
    heights,
    folds,
    seen,
    RIB_LEAST * scale * columnOf,
    RIB_MOST * scale * columnOf
  );
  const down = (column: number, lean: number, room: number): [number, number][] => {
    const [x, y] = [xOf(column), yOf(heights[column])];
    const deep = ground - y;
    const sway = Math.min(deep * 0.09, room * 0.2);
    // Under the sun nothing leans, so each edge keeps a slant of its own.
    const slant = lean + (chance(column * 1.7) - 0.5) * 0.34;
    return [0, 0.3, 0.62, 1].map((t, step) => [
      x + slant * deep * t + (step % 3 ? (chance(column + step * 31) - 0.5) * 2 * sway : 0),
      y + deep * t,
    ]);
  };
  peaks.forEach((at, i) => {
    const { side, strength, lean } = lightAt(at);
    // On the shaded side of the summit it is the lit faces that stand out.
    const shaded = (at - folds[0].at) * away > 0 ? summit.strength : 0;
    for (const [towards, paint, alpha] of [
      [-side, dark, RIB * (1 - shaded)],
      [side, bright, RIB_LIT * shaded],
    ] as const) {
      if (alpha * strength < 0.02) continue;
      const next = peaks[i + towards] ?? (towards < 0 ? seen[0] : seen[1]);
      const gap = next - at;
      const end = farthest(
        heights,
        Math.min(at + gap * 0.3, at + gap * 0.7),
        Math.max(at + gap * 0.3, at + gap * 0.7),
        -1
      );
      const room = Math.abs(xOf(end) - xOf(at));
      if (room < STRIP * scale) continue;
      context.beginPath();
      for (const [x, y] of down(at, lean, room)) context.lineTo(x, y);
      for (const [x, y] of down(end, lean, room).reverse()) context.lineTo(x, y);
      for (let column = end; towards * (column - at) > 0; column -= towards)
        context.lineTo(xOf(column), yOf(heights[column]));
      context.fillStyle = paint;
      context.globalAlpha = strength * alpha;
      context.fill();
    }
  });

  // And the small ones, each on its own saddle.
  for (const fold of folds.slice(1)) {
    const x = xOf(fold.at);
    // A fold on the picture's edge would only leave a strip of itself.
    if (x < left + STRIP * scale || x > right - STRIP * scale) continue;
    const { side, strength, lean } = lightAt(fold.at);
    const shape = shapeOf(fold, lean, land);
    const near = face(shape, fold, side, land);
    const far = face(shape, fold, side === 1 ? -1 : 1, land);
    context.globalAlpha = 1;
    context.fillStyle = bright;
    context.fill(near);
    if (strength < 1) context.fill(far);
    // The lit side of a small fold is a touch darker than the open slope.
    context.fillStyle = dark;
    context.globalAlpha = 0.16 * chance(fold.at * 19);
    context.fill(near);
    context.globalAlpha = strength;
    context.fill(far);
  }
  context.restore();
}
