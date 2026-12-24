import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { useFinePointer, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { COLUMNS, blendRidge, flatRidge, type Ridge } from '@/lib/ridge';
import { cn } from '@/lib/utils';
import { useThemeStore } from '@/stores/themeStore';
import {
  paint,
  readScenePalette,
  type ScenePalette,
  type SceneFrame,
  type SceneRidge,
} from './renderer';

/** A resting scene uses every pixel of the screen; a moving one stays smooth. */
const REST_PIXELS = 8_000_000;
const MOVING_PIXELS = 1_800_000;
/** How long after the last movement the sharp frame is painted. */
const REST_MS = 120;
const MORPH_MS = 1100;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export interface SceneLand extends SceneRidge {
  /** Who this ridge is: the same key keeps its place and morphs. */
  id: string;
}

/** Lets a scroll-driven section place the land itself, frame by frame. */
export interface SceneControl {
  show: (lands: SceneLand[], today: number) => void;
}

interface RidgeSceneProps {
  /** Far to near. */
  lands: SceneLand[];
  today?: number;
  sun?: [number, number];
  /** A picture in a frame: clean bottom edge, no run into the page. */
  framed?: boolean;
  /** The land follows the pointer. For one scene per page. */
  alive?: boolean;
  /** Called with every painted frame, so lines above can move with the land. */
  onFrame?: (ridges: ReadonlyMap<string, Ridge>) => void;
  control?: Ref<SceneControl>;
  className?: string;
}

/**
 * The landscape behind the numbers. Ridges rise from the plain when their
 * data arrives and turn into the next ones when it changes, always starting
 * from the shape on screen. Purely visual: figures belong to what sits on it.
 */
export function RidgeScene({
  lands,
  today = 1,
  sun = [0.7, 0.72],
  framed = false,
  alive = false,
  onFrame,
  control,
  className,
}: RidgeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const theme = useThemeStore((state) => state.resolvedTheme);
  const [painted, setPainted] = useState(false);

  // Everything the frame loop reads lives here, outside React's renders.
  const scene = useRef({
    from: new Map<string, Ridge>(),
    now: new Map<string, Ridge>(),
    lands,
    startedAt: 0,
    settled: true,
    drift: [0, 0] as [number, number],
    aim: [0, 0] as [number, number],
    palette: null as ScenePalette | null,
    request: () => {},
  });
  const frame = useRef<Pick<SceneFrame, 'today' | 'sun' | 'framed'>>({ today, sun, framed });
  frame.current.sun = sun;
  frame.current.framed = framed;
  // A controlled scene is told where today is with every frame instead.
  if (!control) frame.current.today = today;
  const report = useRef(onFrame);
  report.current = onFrame;

  useImperativeHandle(control, () => ({
    show: (next, end) => {
      const state = scene.current;
      state.lands = next;
      state.now = new Map(next.map((land) => [land.id, land.heights]));
      state.from.clear();
      state.settled = true;
      frame.current.today = end;
      state.request();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const state = scene.current;
    let handle = 0;
    let visible = false;
    let rest = 0;
    let box = { width: 0, height: 0 };

    /** Sizes the canvas for a moving or a resting frame. */
    const fit = (pixels: number) => {
      const scale = Math.min(
        window.devicePixelRatio || 1,
        Math.sqrt(pixels / Math.max(1, box.width * box.height))
      );
      const width = Math.round(box.width * scale);
      const height = Math.round(box.height * scale);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    };

    const draw = (pixels: number) => {
      fit(pixels);
      state.palette ??= readScenePalette();
      const done = paint(
        canvas,
        {
          ridges: state.lands.map((land) => ({
            ...land,
            heights: state.now.get(land.id) ?? land.heights,
          })),
          ...frame.current,
          drift: state.drift,
        },
        state.palette
      );
      if (done) setPainted(true);
    };

    const tick = (time: number) => {
      handle = 0;
      if (!visible || box.width === 0) return;
      const t = reduced ? 1 : Math.min(1, (time - state.startedAt) / MORPH_MS);
      for (const land of state.lands) {
        const from = state.from.get(land.id);
        const out = state.now.get(land.id);
        if (from && out) blendRidge(from, land.heights, easeInOut(Math.max(0, t)), out);
      }
      state.settled = t >= 1;
      state.drift[0] += (state.aim[0] - state.drift[0]) * 0.08;
      state.drift[1] += (state.aim[1] - state.drift[1]) * 0.08;
      const following =
        Math.abs(state.aim[0] - state.drift[0]) + Math.abs(state.aim[1] - state.drift[1]) > 0.01;

      draw(MOVING_PIXELS);
      report.current?.(state.now);
      window.clearTimeout(rest);
      if (!state.settled || following) handle = requestAnimationFrame(tick);
      else rest = window.setTimeout(() => visible && draw(REST_PIXELS), REST_MS);
    };
    const request = () => {
      if (!handle) handle = requestAnimationFrame(tick);
    };
    state.request = request;

    const resize = new ResizeObserver(([entry]) => {
      box = { width: entry.contentRect.width, height: entry.contentRect.height };
      request();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) request();
      },
      { rootMargin: '10%' }
    );
    seen.observe(canvas);

    const follow = (event: PointerEvent) => {
      state.aim = [
        (event.clientX / window.innerWidth) * 2 - 1,
        1 - (event.clientY / window.innerHeight) * 2,
      ];
      request();
    };
    const parallax = alive && fine && !reduced;
    if (parallax) window.addEventListener('pointermove', follow, { passive: true });

    return () => {
      cancelAnimationFrame(handle);
      window.clearTimeout(rest);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', follow);
    };
  }, [alive, fine, reduced]);

  useEffect(() => {
    if (lands.length === 0) return;
    const state = scene.current;
    const from = new Map<string, Ridge>();
    for (const land of lands) {
      const current = state.now.get(land.id);
      from.set(land.id, current ? Float32Array.from(current) : flatRidge(land.ends ? 0.02 : 0.12));
      if (!current) state.now.set(land.id, new Float32Array(COLUMNS));
    }
    for (const id of [...state.now.keys()]) if (!from.has(id)) state.now.delete(id);
    state.from = from;
    state.lands = lands;
    state.startedAt = performance.now();
    state.settled = false;
    state.request();
  }, [lands]);

  useEffect(() => {
    // The class is on <html> by the time this runs; the tokens follow it.
    scene.current.palette = null;
    scene.current.request();
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700',
        painted ? 'opacity-100' : 'opacity-0',
        className
      )}
    />
  );
}
