import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { tokenToLab } from '@/lib/oklab';
import { blendRidge, COLUMNS, type Ridge } from '@/lib/ridge';
import { sampleAt, type Extent } from '@/lib/spark';
import { cn } from '@/lib/utils';
import { useThemeStore } from '@/stores/themeStore';
import { scenePaletteFor } from './renderer';
import { paintStrip } from './strip';

const LAY_MS = 900;

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const unit = (t: number) => Math.min(1, Math.max(0, t));

interface LandStripProps {
  /** Oldest first. */
  values: number[];
  /** What the land stands on: the price of that day, or no difference at all. */
  level: number;
  /** Position of the first day in the series, 0 … 1. Before it there is only a line. */
  from?: number;
  /** The span of the strip. Rows that share one can be compared by eye. */
  extent: Extent;
  /** The surface under the strip. */
  surface?: '--card' | '--background' | '--popover';
  /** Whose land it is: gold for a wish, ink for what is already yours. */
  tone?: 'a' | 'b';
  /** How long new values take to grow out of the old ones, in ms. */
  morph?: number;
  /** Waits this long before it is laid down, so a list can go row by row. */
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * The size of a wish in one row: gold land above the level is what it would
 * have brought, a dip under it what it would have cost. Decorative on its own;
 * the figure beside it says the same in words.
 */
export function LandStrip({
  values,
  level,
  from = 0,
  extent,
  surface = '--card',
  tone = 'b',
  morph = 0,
  delay = 0,
  className,
  style,
}: LandStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const theme = useThemeStore((state) => state.resolvedTheme);
  /** When this strip was first laid down; it happens once. */
  const laidAt = useRef(0);
  /** What is on the canvas, and what it was when the values last changed. */
  const drawn = useRef<{ heights: Ridge; level: number } | null>(null);

  const shape = useMemo(() => {
    const span = extent.max - extent.min;
    const heightOf = (value: number) => (span > 0 ? (value - extent.min) / span : 0.5);
    const heights: Ridge = new Float32Array(COLUMNS);
    for (let i = 0; i < COLUMNS; i += 1) heights[i] = heightOf(sampleAt(values, i / (COLUMNS - 1)));
    return { heights, level: heightOf(level) };
  }, [extent.max, extent.min, level, values]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || values.length < 2) return undefined;
    let handle = 0;
    let box = { width: 0, height: 0 };
    const before = drawn.current && {
      heights: Float32Array.from(drawn.current.heights),
      level: drawn.current.level,
    };
    const blends = before !== null && morph > 0 && !reduced;
    const changedAt = performance.now();

    const draw = (time: number) => {
      handle = 0;
      if (box.width === 0 || laidAt.current === 0) return;
      const scale = window.devicePixelRatio || 1;
      const [width, height] = [Math.round(box.width * scale), Math.round(box.height * scale)];
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const t = reduced ? 1 : unit((time - laidAt.current - delay) / LAY_MS);
      const turned = blends ? easeOut(unit((time - changedAt) / morph)) : 1;
      const heights =
        blends && turned < 1
          ? blendRidge(before.heights, shape.heights, turned, new Float32Array(COLUMNS))
          : shape.heights;
      const level = blends ? before.level + (shape.level - before.level) * turned : shape.level;
      drawn.current = { heights, level };
      const style = getComputedStyle(document.documentElement);
      paintStrip(
        canvas,
        {
          heights,
          level,
          tone,
          from: from * (COLUMNS - 1),
          laid: easeOut(t),
          quiet: tokenToLab(style.getPropertyValue('--input')),
          under: tokenToLab(style.getPropertyValue(surface)),
          scale,
        },
        scenePaletteFor(theme)
      );
      if (t < 1 || turned < 1) handle = requestAnimationFrame(draw);
    };
    const request = () => {
      handle ||= requestAnimationFrame(draw);
    };

    const resize = new ResizeObserver(([entry]) => {
      box = { width: entry.contentRect.width, height: entry.contentRect.height };
      request();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      laidAt.current ||= performance.now();
      request();
      seen.disconnect();
    });
    seen.observe(canvas);
    return () => {
      cancelAnimationFrame(handle);
      resize.disconnect();
      seen.disconnect();
    };
  }, [delay, from, morph, reduced, shape, surface, theme, tone, values.length]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('block h-16 w-full', className)}
      style={style}
    />
  );
}
