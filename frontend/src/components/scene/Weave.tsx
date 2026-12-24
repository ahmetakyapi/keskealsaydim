import { useEffect, useMemo, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { leadSteps } from '@/lib/windows';
import { useThemeStore } from '@/stores/themeStore';
import { scenePaletteFor } from './renderer';
import { paintWeave } from './weave';

const WEAVE_MS = 1100;

interface WeaveProps {
  /** The second share against the first, one number per knot (`ratioOf`). */
  ratio: number[];
  picked?: [number, number] | null;
  /** Room on each side of the base for the handles, in CSS pixels. */
  pad?: number;
  /** Weaves itself row by row when first seen. */
  animate?: boolean;
  className?: string;
}

/** The picture of every window; the words and the handles belong to its owner. */
export function Weave({ ratio, picked = null, pad = 0, animate = false, className }: WeaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useThemeStore((state) => state.resolvedTheme);
  const reduced = usePrefersReducedMotion();
  const wovenAt = useRef(0);
  const still = !animate || reduced;
  const leads = useMemo(() => leadSteps(ratio), [ratio]);
  const [buy, sell] = picked ?? [-1, -1];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || ratio.length < 2) return undefined;
    let handle = 0;
    let box = { width: 0, height: 0 };

    const draw = (time: number) => {
      handle = 0;
      if (box.width === 0 || (!still && wovenAt.current === 0)) return;
      const scale = window.devicePixelRatio || 1;
      const [width, height] = [Math.round(box.width * scale), Math.round(box.height * scale)];
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const woven = still ? 1 : Math.min(1, Math.max(0, (time - wovenAt.current) / WEAVE_MS));
      paintWeave(
        canvas,
        {
          ratio,
          leads,
          woven,
          picked: buy < 0 ? null : [buy, sell],
          left: pad * scale,
          right: width - pad * scale,
          base: height,
          top: Math.min(pad, 10) * scale,
          scale,
        },
        scenePaletteFor(theme)
      );
      if (woven < 1) handle = requestAnimationFrame(draw);
    };
    const request = () => {
      handle ||= requestAnimationFrame(draw);
    };

    const resize = new ResizeObserver(([entry]) => {
      box = { width: entry.contentRect.width, height: entry.contentRect.height };
      request();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        wovenAt.current ||= performance.now();
        request();
        seen.disconnect();
      },
      { threshold: 0.25 }
    );
    seen.observe(canvas);
    return () => {
      cancelAnimationFrame(handle);
      resize.disconnect();
      seen.disconnect();
    };
  }, [buy, leads, pad, ratio, sell, still, theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn('block', className)} />;
}
