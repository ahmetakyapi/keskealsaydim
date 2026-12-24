import { directionOf, type Direction } from './format';

/** A move this large, in percent, gets the full colour. */
const FULL = 4;
/** Kept low enough that the tile's own text stays readable on both themes. */
const MIN = 0.1;
const MAX = 0.42;

/** Colour strength for a daily move; saturates so one outlier cannot dim the rest. */
export function heatOf(changePercent: number): {
  direction: Direction;
  strength: number;
} {
  const direction = directionOf(changePercent, 0.005);
  if (direction === 'flat') return { direction, strength: 0 };
  const share = Math.min(1, Math.abs(changePercent) / FULL);
  return {
    direction,
    strength: Number((MIN + (MAX - MIN) * share).toFixed(3)),
  };
}
