/**
 * Land the size of a row: a series standing on a level. What rises above the
 * level is folded land in the colour of the wish, what stays under it is a
 * quiet dip in the colour of what you own, and before the first day there is
 * only a line.
 */
import { labToCss, mixLab, type Lab } from '@/lib/oklab';
import { COLUMNS, type Ridge } from '@/lib/ridge';
import { heightAt, paintLand } from './land';
import type { ScenePalette } from './renderer';

export interface StripFrame {
  /** The series, as fractions of the strip measured from its bottom edge. */
  heights: Ridge;
  /** Height of the ground, as a fraction. */
  level: number;
  /** Column on which the land begins. */
  from: number;
  /** Whose land rises above the level. */
  tone: 'a' | 'b';
  /** How much of it has been laid down, 0 … 1. */
  laid: number;
  /** Colour of the line before the first day. */
  quiet: Lab;
  /** Colour the strip lies on. */
  under: Lab;
  /** Canvas pixels per CSS pixel. */
  scale: number;
}

/** All in CSS pixels. */
const LINE = 2;
const DOT = 4;
/** Room for the dot at the end. */
const PAD = DOT + 2;

export function paintStrip(
  target: HTMLCanvasElement,
  { heights, level, from, tone, laid, quiet, under, scale }: StripFrame,
  palette: ScenePalette
): void {
  const context = target.getContext('2d');
  if (!context) return;
  const { width, height } = target;
  context.clearRect(0, 0, width, height);
  context.lineJoin = 'round';
  context.lineCap = 'round';

  const pad = PAD * scale;
  const xOf = (column: number) => pad + (column / (COLUMNS - 1)) * (width - 2 * pad);
  const yOf = (value: number) => pad + (1 - value) * (height - 2 * pad);
  const last = (COLUMNS - 1) * laid;
  const ground = Math.round(yOf(level));
  const [start, end] = [xOf(from), xOf(last)];

  const series = (begin: number, stop: number) => {
    const path = new Path2D();
    path.moveTo(xOf(begin), yOf(heightAt(heights, begin)));
    for (let i = Math.floor(begin) + 1; i < stop; i += 1) path.lineTo(xOf(i), yOf(heights[i]));
    path.lineTo(xOf(stop), yOf(heightAt(heights, stop)));
    return path;
  };
  const stroke = (path: Path2D, color: Lab, wide = LINE) => {
    context.strokeStyle = labToCss(color);
    context.lineWidth = wide * scale;
    context.stroke(path);
  };

  if (from > 0) stroke(series(0, Math.min(from, last)), quiet, 1.5);
  if (last <= from) return;

  // What the wish would have added, as land on the level.
  const risen = heights.map((value) => Math.max(0, value - level));
  paintLand(context, {
    heights: risen,
    xOf,
    yOf: (value) => ground - value * (height - 2 * pad),
    left: start,
    right: end,
    ground,
    sunX: xOf(COLUMNS - 1),
    reach: Math.max(width, 480 * scale),
    lit: palette[tone].lit,
    shade: palette[tone].shade,
    scale,
  });

  // And what it would have cost.
  const crest = series(from, last);
  const dip = new Path2D(crest);
  dip.lineTo(end, ground);
  dip.lineTo(start, ground);
  dip.closePath();
  const half = (above: boolean, draw: () => void) => {
    context.save();
    context.beginPath();
    context.rect(0, above ? 0 : ground, width, above ? ground : height - ground);
    context.clip();
    draw();
    context.restore();
  };
  half(false, () => {
    context.fillStyle = labToCss(mixLab(under, palette.a.line, 0.16));
    context.fill(dip);
  });

  const base = new Path2D();
  base.moveTo(start, ground);
  base.lineTo(end, ground);
  stroke(base, palette.a.line, 1.5);
  half(true, () => stroke(crest, palette[tone].line));
  half(false, () => stroke(crest, palette.a.line));

  const y = yOf(heightAt(heights, last));
  const dot = (x: number, at: number, color: Lab, ring = false) => {
    context.fillStyle = labToCss(under);
    context.beginPath();
    context.arc(x, at, (DOT + (ring ? 0 : 2)) * scale, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x, at, (ring ? DOT - 0.75 : DOT) * scale, 0, Math.PI * 2);
    if (ring) {
      context.strokeStyle = labToCss(color);
      context.lineWidth = 1.75 * scale;
      context.stroke();
    } else {
      context.fillStyle = labToCss(color);
      context.fill();
    }
  };
  if (from > 0) dot(start, ground, palette.a.line, true);
  dot(end, y, (y <= ground ? palette[tone] : palette.a).line);
}
