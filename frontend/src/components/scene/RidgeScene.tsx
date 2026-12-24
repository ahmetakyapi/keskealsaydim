import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { useFinePointer, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { COLUMNS, blendRidge, flatRidge, type Ridge } from '@/lib/ridge';
import { cn } from '@/lib/utils';
import { useThemeStore } from '@/stores/themeStore';
import { paint, readScenePalette, type ScenePalette, type SceneRidge } from './renderer';

/** No screen gets more pixels than this; a slow one gets fewer while moving. */
const MOST_PIXELS = 9_000_000;
const SLOW_PIXELS = 1_400_000;
/** A frame slower than this counts against the full resolution. */
const SLOW_FRAME_MS = 30;
/** How long after the last movement a slow screen gets its sharp frame. */
const REST_MS = 120;
/** The land turns into the next one, and the figure over it counts in step. */
export const MORPH_MS = 1100;
const RISE_MS = 1500;
/** How long the first walk from the first day to today takes. */
export const SWEEP_MS = 1700;
/** How far under its place the sun starts, as a fraction of the scene. */
const RISE_FROM = 0.42;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 4;
/** Sets off at once and slows down into today. */
const walk = (t: number) => 1 - (1 - t) ** 2.4;
const unit = (t: number) => Math.min(1, Math.max(0, t));

export type Place = [number, number];

/** Radius of the sun in a picture of this size, in pixels. */
export const sunRadius = (width: number, height: number): number =>
  Math.min(54, Math.max(15, Math.min(width, height * 1.3) * 0.062));

export interface SceneLand extends SceneRidge {
  /** Who this ridge is: the same key keeps its place and morphs. */
  id: string;
  /** The values it is made of. Unchanged ones mean only the picture's size did. */
  source?: unknown;
}

/** Lets a scroll-driven section place the land and the sun, frame by frame. */
export interface SceneControl {
  show: (lands: SceneLand[], today: number, sun: Place) => void;
}

interface RidgeSceneProps {
  /** Far to near. */
  lands: SceneLand[];
  today?: number;
  /** Where the sun stands on its own, as fractions from the bottom left. */
  sun?: Place;
  /** Calls the sun to a place, e.g. over the day under the pointer. */
  sunAt?: Place | null;
  /**
   * On first sight the sun walks from the first day to today and the data's
   * land appears day by day under it. Otherwise the land rises as a whole.
   */
  sweep?: boolean;
  /**
   * How far over the crest of its day the sun stands while it walks, and the
   * height it never passes, so that it stays under what is written in the sky.
   */
  over?: { lift: number; most: number };
  /** Told how far the walk has come, 0 … 1, so a figure can keep step with it. */
  onWalk?: (reached: number) => void;
  /** The far mountains follow the pointer. For one scene per page. */
  alive?: boolean;
  control?: Ref<SceneControl>;
  className?: string;
}

/**
 * The landscape behind the numbers. Ridges rise from the plain when their
 * data arrives and turn into the next ones when it changes, always starting
 * from the shape on screen; the sun rises with the first one and again with
 * every change of theme. Purely visual: figures belong to what sits on it.
 */
export function RidgeScene({
  lands,
  today = 1,
  sun = [0.7, 0.72],
  sunAt = null,
  sweep = false,
  over,
  onWalk,
  alive = false,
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
    today,
    startedAt: 0,
    /** When the sun last rose; 0 until the first land is in. */
    roseAt: 0,
    /** When the walk to today began; it happens once. */
    sweptAt: 0,
    /** The end of that walk has been told. */
    arrived: false,
    settled: true,
    sun: [...sun] as Place,
    drift: [0, 0] as Place,
    aim: [0, 0] as Place,
    palette: null as ScenePalette | null,
    request: () => {},
  });
  // A controlled scene is told where today and the sun are with every frame.
  if (!control) scene.current.today = today;
  const wanted = useRef<{ place: Place; called: boolean }>({ place: sun, called: false });
  if (!control) wanted.current = { place: sunAt ?? sun, called: sunAt !== null };
  const [sunX, sunY] = wanted.current.place;
  const told = useRef(onWalk);
  told.current = onWalk;
  const above = useRef(over);
  above.current = over;

  useImperativeHandle(control, () => ({
    show: (next, end, place) => {
      const state = scene.current;
      state.lands = next;
      state.now = new Map(next.map((land) => [land.id, land.heights]));
      state.from.clear();
      state.today = end;
      state.sun = [...place];
      wanted.current = { place, called: true };
      state.roseAt ||= performance.now();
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
    let before = 0;
    let slow = 0;

    const draw = (time: number, pixels: number) => {
      const scale = Math.min(
        window.devicePixelRatio || 1,
        Math.sqrt(pixels / Math.max(1, box.width * box.height))
      );
      const width = Math.round(box.width * scale);
      const height = Math.round(box.height * scale);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      state.palette ??= readScenePalette();
      // A scene that will be walked keeps its sun down until there is a road.
      const waits = sweep && state.sweptAt === 0;
      const risen = reduced ? 1 : waits ? 0 : easeOut(unit((time - state.roseAt) / RISE_MS));
      const walked = reduced || !sweep ? 1 : walk(unit((time - state.sweptAt) / SWEEP_MS));
      const head = state.today * walked;
      const bound = walked < 1 ? above.current : undefined;
      let sunY = state.sun[1] - (1 - risen) * RISE_FROM;
      if (bound) {
        const at = Math.round(head * (COLUMNS - 1));
        const crest = Math.max(
          0,
          ...state.lands.map((land) => (land.ends ? (state.now.get(land.id)?.[at] ?? 0) : 0))
        );
        const low = Math.min(bound.most, crest + bound.lift);
        sunY = low + (state.sun[1] - low) * walked ** 5;
      }
      if (!waits && !state.arrived) {
        told.current?.(walked);
        state.arrived = walked >= 1;
      }
      paint(
        canvas,
        {
          ridges: state.lands.map((land) => ({
            ...land,
            heights: state.now.get(land.id) ?? land.heights,
          })),
          today: head,
          sun: [
            // Over the day being laid down, until it arrives at its own place.
            head + (state.sun[0] - head) * walked ** 3,
            sunY,
            sunRadius(box.width, box.height),
          ],
          drift: state.drift,
          scale,
        },
        state.palette
      );
      setPainted(true);
    };

    const tick = (time: number) => {
      handle = 0;
      if (!visible || box.width === 0) return;
      const passed = before ? Math.min(100, time - before) : 16;
      if (before) slow = passed > SLOW_FRAME_MS ? slow + 1 : Math.max(0, slow - 0.25);

      const t = reduced ? 1 : unit((time - state.startedAt) / MORPH_MS);
      for (const land of state.lands) {
        const from = state.from.get(land.id);
        const out = state.now.get(land.id);
        if (from && out) blendRidge(from, land.heights, easeInOut(t), out);
      }
      state.settled = t >= 1;

      // The sun hurries to a day someone points at and takes its time back.
      const { place, called } = wanted.current;
      const pull = reduced ? 1 : 1 - Math.exp(-passed / (called ? 90 : 340));
      const follow = 1 - Math.exp(-passed / 190);
      let moving = 0;
      for (const axis of [0, 1] as const) {
        state.sun[axis] += (place[axis] - state.sun[axis]) * pull;
        state.drift[axis] += (state.aim[axis] - state.drift[axis]) * follow;
        moving += Math.abs(place[axis] - state.sun[axis]) * 8;
        moving += Math.abs(state.aim[axis] - state.drift[axis]);
      }
      const rising =
        !reduced &&
        state.roseAt > 0 &&
        (time - state.roseAt < RISE_MS || (sweep && time - state.sweptAt < SWEEP_MS));

      const tired = slow > 5;
      draw(time, tired ? SLOW_PIXELS : MOST_PIXELS);
      window.clearTimeout(rest);
      if (!state.settled || rising || moving > 0.01) {
        before = time;
        handle = requestAnimationFrame(tick);
      } else {
        before = 0;
        if (tired)
          rest = window.setTimeout(() => visible && draw(performance.now(), MOST_PIXELS), REST_MS);
      }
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
  }, [alive, fine, reduced, sweep]);

  useEffect(() => {
    if (lands.length === 0) return;
    const state = scene.current;
    const resized =
      state.now.size > 0 &&
      lands.length === state.lands.length &&
      lands.every(
        ({ id, source }, i) =>
          source !== undefined && source === state.lands[i].source && id === state.lands[i].id
      );
    if (resized) {
      state.lands = lands;
      state.from.clear();
      for (const land of lands) state.now.set(land.id, Float32Array.from(land.heights));
      state.request();
      return;
    }
    const from = new Map<string, Ridge>();
    for (const land of lands) {
      const current = state.now.get(land.id);
      // Swept land is laid down in its own shape; the rest rises from a plain.
      const start =
        sweep && land.ends && !state.sweptAt
          ? land.heights
          : (current ?? flatRidge(land.ends ? 0.02 : 0.12));
      from.set(land.id, Float32Array.from(start));
      if (!current) state.now.set(land.id, new Float32Array(COLUMNS));
    }
    for (const id of [...state.now.keys()]) if (!from.has(id)) state.now.delete(id);
    state.from = from;
    state.lands = lands;
    state.startedAt = performance.now();
    if (!state.sweptAt && lands.some((land) => land.ends)) {
      state.sweptAt = state.startedAt;
      state.roseAt = state.startedAt;
    }
    state.settled = false;
    state.request();
  }, [lands, sweep]);

  useEffect(() => {
    scene.current.request();
  }, [sunX, sunY]);

  useEffect(() => {
    // The class is on <html> by the time this runs; the tokens follow it.
    const state = scene.current;
    if (state.palette && state.roseAt) state.roseAt = performance.now();
    state.palette = null;
    state.request();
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
