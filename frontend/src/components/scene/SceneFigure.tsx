import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type CSSProperties,
} from 'react';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn, formatWholeLira } from '@/lib/utils';
import { easeInOut, MORPH_MS, SWEEP_MS } from './RidgeScene';

/** Later than this the walk is not coming, and the figure says its amount. */
const LATE_MS = SWEEP_MS + 900;

export interface FigureControl {
  /** Puts a passing amount on show without a render. */
  show: (value: number) => void;
}

interface SceneFigureProps {
  value: number;
  /** Said instead of an amount, when the answer is not one. */
  words?: string;
  /** What it starts from when its scene opens; from there it runs with the sun. */
  from?: number;
  /** Someone is reading a day: no counting, the amount follows the finger. */
  reading?: boolean;
  format?: (value: number) => string;
  className?: string;
}

/**
 * The one big figure of a screen. It walks to today together with the sun,
 * follows the day being read, and counts from an old answer to the next one.
 */
export const SceneFigure = forwardRef<FigureControl, SceneFigureProps>(function SceneFigure(
  { value, words, from, reading = false, format = formatWholeLira, className },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const nodeRef = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const walked = useRef(false);
  const formatRef = useRef(format);
  formatRef.current = format;

  const write = useCallback((amount: number) => {
    shown.current = amount;
    if (nodeRef.current) nodeRef.current.textContent = formatRef.current(amount);
  }, []);

  useImperativeHandle(ref, () => ({
    show: (amount) => {
      walked.current = true;
      if (words === undefined) write(amount);
    },
  }));

  // Opens on its first day and waits for the sun.
  const opening = useRef(from !== undefined && !reduced && words === undefined);
  useEffect(() => {
    if (!opening.current) return undefined;
    const timer = window.setTimeout(() => {
      opening.current = false;
      if (!walked.current) write(target.current);
    }, LATE_MS);
    return () => window.clearTimeout(timer);
  }, [write]);

  const target = useRef(value);
  const wasReading = useRef(false);
  useLayoutEffect(() => {
    const direct = reading || wasReading.current;
    wasReading.current = reading;
    const first = target.current === value && !direct;
    target.current = value;
    if (words !== undefined) return undefined;
    if (first && opening.current && from !== undefined) {
      if (!walked.current) write(from);
      return undefined;
    }
    if (direct || reduced || shown.current === value) {
      write(value);
      return undefined;
    }
    const [start, began] = [shown.current, performance.now()];
    write(start);
    let handle = requestAnimationFrame(function count(time) {
      const t = Math.min(1, Math.max(0, (time - began) / MORPH_MS));
      write(start + (value - start) * easeInOut(t));
      if (t < 1) handle = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(handle);
  }, [from, reading, reduced, value, words, write]);

  const text = words ?? format(value);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        ref={nodeRef}
        key={words === undefined ? 'amount' : 'words'}
        aria-hidden="true"
        data-numeric=""
        className={cn('figure', className)}
        style={{ '--n': Math.max(5, text.length) } as CSSProperties}
      >
        {text}
      </span>
    </>
  );
});
