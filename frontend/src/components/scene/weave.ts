/**
 * Every buying day against every selling day, woven like a kilim: time runs
 * along the base, the longer the money stayed in the higher the knot, and the
 * whole period is the tip. Gold where the wish was right, ink where you were.
 */
import { labToCss } from '@/lib/oklab';
import { toneOf, type Steps } from '@/lib/windows';
import type { ScenePalette } from './renderer';

export interface WeaveFrame {
  /** How the second share stands against the first on each knot's day. */
  ratio: number[];
  /** Where the second and the third step of a lead begin. */
  leads: Steps;
  /** Rows already woven, 0 … 1 of them. */
  woven: number;
  /** The window being read; everything outside it steps back. */
  picked: [number, number] | null;
  /** Where the base runs, in canvas pixels. */
  left: number;
  right: number;
  base: number;
  top: number;
  scale: number;
}

export function paintWeave(target: HTMLCanvasElement, frame: WeaveFrame, palette: ScenePalette) {
  const context = target.getContext('2d');
  if (!context) return;
  const { ratio, leads, woven, picked, left, right, base, top, scale } = frame;
  context.clearRect(0, 0, target.width, target.height);
  const days = ratio.length;
  if (days < 2) return;

  const wide = (right - left) / (days - 1);
  const tall = (base - top) / (days - 1);
  const rows = Math.round((days - 1) * woven);

  // One path per colour: neighbours of one colour then have no seam at all.
  const paths = new Map<number, Path2D>();
  const knot = (tone: number, buy: number, sell: number, inside: boolean) => {
    const key = tone * 2 + (inside ? 1 : 0);
    let path = paths.get(key);
    if (!path) paths.set(key, (path = new Path2D()));
    const x = left + ((buy + sell) / 2) * wide;
    const y = base - (sell - buy) * tall;
    path.moveTo(x - wide / 2, y);
    path.lineTo(x, y - tall);
    path.lineTo(x + wide / 2, y);
    path.lineTo(x, y + tall);
    path.closePath();
  };
  for (let stay = 0; stay <= rows; stay += 1)
    for (let buy = 0; buy + stay < days; buy += 1) {
      const sell = buy + stay;
      const inside = !picked || (buy >= picked[0] && sell <= picked[1]);
      // The base row has no window of its own; it takes the one around it.
      const tone = stay
        ? toneOf(ratio, buy, sell, leads)
        : toneOf(ratio, Math.max(0, buy - 1), Math.min(days - 1, buy + 1), leads);
      knot(tone, buy, sell, inside);
    }

  context.save();
  context.beginPath();
  context.moveTo(left - wide / 2, base);
  context.lineTo((left + right) / 2, top - tall);
  context.lineTo(right + wide / 2, base);
  context.closePath();
  context.clip();
  context.lineJoin = 'round';
  for (const inside of [false, true])
    for (const side of ['a', 'b'] as const)
      for (const [step, full] of palette.weave[side].steps.entries()) {
        const path = paths.get((side === 'b' ? step + 1 : -step - 1) * 2 + (inside ? 1 : 0));
        if (!path) continue;
        const colour = labToCss(inside ? full : palette.weave[side].aside);
        context.fillStyle = colour;
        context.strokeStyle = colour;
        // Closes the hairline two neighbours of different colours would leave.
        context.lineWidth = 0.7 * scale;
        context.fill(path);
        context.stroke(path);
      }
  context.restore();
}
