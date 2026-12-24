import { labToCss, tokenToLab, type Lab } from '@/lib/oklab';
import { COLUMNS, besides, type Ridge } from '@/lib/ridge';
import type { ResolvedTheme } from '@/stores/themeStore';
import { deeper, gradient, heightAt, mixFace, outline, paintLand, type Face } from './land';

/**
 * Paints a scene: a sky that warms towards the horizon, one sun, and ridges of
 * folded land in front of it. Drawn at the screen's own pixels, and only when
 * a scene asks for a frame.
 */

export interface SceneRidge {
  heights: Ridge;
  /** 0 far away … 1 closest: how deep its colour is and how much it moves. */
  near: number;
  /** Whose land it is: yours, or the one you wish you had. None is neutral. */
  tone?: 'a' | 'b';
  /** How much of that colour shows, 0 … 1. */
  glow?: number;
  /** Stops at `today`; far ridges run past both sides. */
  ends?: boolean;
}

export interface SceneFrame {
  /** Far to near. */
  ridges: SceneRidge[];
  today: number;
  /** Centre, as fractions of the scene, and radius in CSS pixels. */
  sun: [number, number, number];
  /** Pointer offset, about -1 … 1. Only the far mountains answer to it. */
  drift: [number, number];
  /** Canvas pixels per CSS pixel. */
  scale: number;
}

export interface ScenePalette {
  /** From the top down to the horizon. */
  sky: [Lab, Lab, Lab];
  sun: Lab;
  /** The rings around it. */
  halo: Lab;
  /** Lit and shaded face, for the farthest and the nearest neutral ridge. */
  far: { lit: [Face, Face]; shade: [Face, Face] };
  a: { lit: Face; shade: Face; line: Lab };
  b: { lit: Face; shade: Face; line: Lab };
  /** Runs beside a line where gold and silver would meet at one lightness. */
  seam: Lab;
  /** The pattern of all days: weakest to strongest lead, and what is not chosen. */
  weave: Record<'a' | 'b', { steps: [Lab, Lab, Lab]; aside: Lab }>;
}

/** All in CSS pixels. Thickness of the cut at today. */
const CUT = 9;
/** Width of a data line, and of the seam on each side of it. */
const LINE = 2.25;
const SEAM = 1.25;
/** How far scenery runs past the picture, so it never shows an end. */
const PAST = 56;
/** Two lines closer than this are one line. */
const TOUCH = 1.75;
/** How much darker your land is below what the other share would have made. */
const LEAD = 0.3;

export function paint(
  target: HTMLCanvasElement,
  { ridges, today, sun, drift, scale }: SceneFrame,
  palette: ScenePalette
): void {
  const context = target.getContext('2d', { alpha: false });
  if (!context) return;
  const { width, height } = target;

  // The warm end of the sky sits where the farthest mountains begin.
  const back = ridges.find((ridge) => !ridge.ends)?.heights;
  const horizon = back ? back.reduce((sum, value) => sum + value, 0) / COLUMNS : 0.3;
  context.fillStyle = gradient(context, 0, (1 - horizon) * height, ...palette.sky);
  context.fillRect(0, 0, width, height);

  const [sunX, sunY, radius] = [sun[0] * width, (1 - sun[1]) * height, sun[2] * scale];
  for (const [size, alpha, color] of [
    [2.5, 0.22, palette.halo],
    [1.5, 0.28, palette.halo],
    [1, 1, palette.sun],
  ] as const) {
    context.fillStyle = labToCss(color);
    context.globalAlpha = alpha;
    context.beginPath();
    context.arc(sunX, sunY, radius * size, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  // On whole pixels, or whatever stands behind shines through the cut's edges.
  const end = Math.round(today * width);
  const depth = Math.round(CUT * scale);
  const yours = ridges.find((ridge) => ridge.ends && ridge.tone === 'a')?.heights;
  const other = ridges.find((ridge) => ridge.ends && ridge.tone === 'b');
  const clear = yours && other ? besides(yours, other.heights, (TOUCH * scale) / height) : null;
  const drawn = ridges.map((ridge) =>
    clear && ridge === other ? { ...ridge, heights: clear } : ridge
  );

  const flatX = (column: number) => (column / (COLUMNS - 1)) * width;
  const flatY = (value: number) => (1 - value) * height;
  for (const { heights, near, tone, glow = 1, ends } of drawn) {
    let lit = mixFace(palette.far.lit[0], palette.far.lit[1], near);
    let shade = mixFace(palette.far.shade[0], palette.far.shade[1], near);
    if (tone) {
      lit = mixFace(lit, palette[tone].lit, glow);
      shade = mixFace(shade, palette[tone].shade, glow);
    }

    // Data keeps its place; what stands behind it gives way to the pointer.
    const loose = ends ? 0 : 0.35 + near;
    const past = ends ? 0 : PAST * scale;
    const shiftX = -drift[0] * loose * 7 * scale;
    const shiftY = drift[1] * loose * 4 * scale;
    paintLand(context, {
      heights,
      xOf: (column) => (column / (COLUMNS - 1)) * (width + 2 * past) - past + shiftX,
      yOf: (value) => flatY(value) + shiftY,
      left: 0,
      right: end < width - 1 ? end : width,
      ground: height + Math.max(0, shiftY),
      sunX,
      reach: width,
      lit,
      shade,
      scale,
    });

    // Where the data stops the land is cut, and the cut has a thickness.
    if (today < 1) {
      const y = ends
        ? flatY(heightAt(heights, today * (COLUMNS - 1)))
        : flatY(heightAt(heights, ((end - shiftX + past) / (width + 2 * past)) * (COLUMNS - 1))) +
          shiftY;
      context.fillStyle = gradient(context, y, height, deeper(shade[0]), deeper(shade[1], 0.84));
      context.beginPath();
      context.moveTo(end, y);
      context.lineTo(end + depth, y + depth * 0.7);
      context.lineTo(end + depth, height);
      context.lineTo(end, height);
      context.fill();
    }
  }

  // Where yours is ahead, what the other would have made is the darker part of
  // your land, so the lead stays a band you can see.
  if (yours && clear) {
    const under = outline({ heights: clear, xOf: flatX, yOf: flatY, ground: height });
    context.save();
    context.beginPath();
    context.rect(0, 0, end, height);
    context.clip();
    context.clip(outline({ heights: yours, xOf: flatX, yOf: flatY, ground: height }));
    context.fillStyle = labToCss(deeper(palette.a.shade[1], 0.8));
    context.globalAlpha = LEAD;
    context.fill(under);
    context.restore();
  }

  // The lines come last: where one ridge hides another, its line still shows.
  context.lineJoin = 'round';
  context.lineCap = 'round';
  const last = today * (COLUMNS - 1);
  const crest = (heights: Ridge) => {
    const path = new Path2D();
    for (let i = 0; i <= last; i += 1) path.lineTo(flatX(i), flatY(heights[i]));
    path.lineTo(end, flatY(heightAt(heights, last)));
    return path;
  };
  const stroke = (path: Path2D, color: Lab, wide: number) => {
    context.strokeStyle = labToCss(color);
    context.lineWidth = wide * scale;
    context.stroke(path);
  };
  // Yours first, so that where the two are one the wish is the line you see.
  for (const { heights, tone, glow = 1, ends } of [...drawn].reverse()) {
    if (!tone || glow <= 0) continue;
    const path = crest(heights);
    context.globalAlpha = glow;
    if (tone === 'a') stroke(path, palette.seam, LINE + 2 * SEAM);
    else if (ends && yours) {
      context.save();
      context.clip(outline({ heights: yours, xOf: flatX, yOf: flatY, ground: height }));
      stroke(path, palette.seam, LINE + 2 * SEAM);
      context.restore();
    }
    stroke(path, palette[tone].line, LINE);
  }
  context.globalAlpha = 1;
}

/** Reads the scene's colours off the page, so both themes stay in index.css. */
export function readScenePalette(): ScenePalette {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => tokenToLab(style.getPropertyValue(name));
  const face = (name: string): Face => [token(name), token(`${name}-foot`)];
  return {
    sky: [token('--sky-top'), token('--sky-mid'), token('--sky-low')],
    sun: token('--sun'),
    halo: token('--halo'),
    far: {
      lit: [face('--back-lit'), face('--front-lit')],
      shade: [face('--back-shade'), face('--front-shade')],
    },
    a: {
      lit: face('--land-a-lit'),
      shade: face('--land-a-shade'),
      line: token('--line-a'),
    },
    b: {
      lit: face('--land-b-lit'),
      shade: face('--land-b-shade'),
      line: token('--line-b'),
    },
    seam: token('--seam'),
    weave: {
      a: {
        steps: [token('--weave-a-1'), token('--weave-a-2'), token('--line-a')],
        aside: token('--input'),
      },
      b: {
        steps: [token('--weave-b-1'), token('--weave-b-2'), token('--line-b')],
        aside: token('--muted'),
      },
    },
  };
}

let read: { theme: ResolvedTheme; palette: ScenePalette } | null = null;

/** The same, read once per theme: a page may hold a dozen small pictures. */
export function scenePaletteFor(theme: ResolvedTheme): ScenePalette {
  if (read?.theme !== theme) read = { theme, palette: readScenePalette() };
  return read.palette;
}
