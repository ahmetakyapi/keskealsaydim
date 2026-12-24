import { describe, expect, it } from 'vitest';
import {
  COLUMNS,
  besides,
  blendRidge,
  chartRidge,
  farRidge,
  flatRidge,
  heightScale,
  spreadLabels,
  stackLabels,
} from './ridge';

const plot = { today: 0.8, top: 0.7, floor: 0.2 };

describe('ridges', () => {
  it('puts the highest and lowest money on the plot edges, for both series', () => {
    const heightOf = heightScale(
      [
        [100, 200],
        [50, 400],
      ],
      plot
    );
    expect(heightOf(400)).toBeCloseTo(0.7);
    expect(heightOf(50)).toBeCloseTo(0.2);
    expect(heightOf(225)).toBeCloseTo(0.45);
  });

  it('keeps a flat series in the middle instead of dividing by zero', () => {
    expect(heightScale([[5, 5]], plot)(5)).toBeCloseTo(0.45);
  });

  it('ends the data at today and holds the last height after it', () => {
    const ridge = chartRidge([0, 1], (value) => value, 0.8);
    const today = Math.round(0.8 * (COLUMNS - 1));
    expect(ridge[0]).toBe(0);
    expect(ridge[today]).toBeCloseTo(1, 2);
    expect(ridge[COLUMNS - 1]).toBe(1);
    expect(ridge[Math.round(today / 2)]).toBeCloseTo(0.5, 2);
  });

  it('reads far ridges on a log scale and survives a zero price', () => {
    const ridge = farRidge([1, 10, 100], 0.3, 0.2);
    expect(ridge[0]).toBeCloseTo(0.3);
    expect(ridge[COLUMNS - 1]).toBeCloseTo(0.5);
    expect(ridge[Math.round((COLUMNS - 1) / 2)]).toBeCloseTo(0.4, 2);
    expect([...farRidge([0, 5], 0, 1)].every(Number.isFinite)).toBe(true);
  });

  it('blends in place', () => {
    const out = flatRidge();
    blendRidge(flatRidge(0), flatRidge(1), 0.25, out);
    expect(out[10]).toBeCloseTo(0.25);
  });

  it('eases a price that stood still, so a far ridge has no stairs', () => {
    const steps = farRidge([1, 1, 1, 10, 10, 10], 0, 1);
    const jumps = [...steps].slice(1).map((value, i) => value - steps[i]);
    expect(Math.max(...jumps)).toBeLessThan(0.03);
    expect(jumps.every((jump) => jump >= -1e-6)).toBe(true);
  });

  it('lays a second line on the first where they nearly touch, without a jump', () => {
    const first = flatRidge(0.5);
    const second = Float32Array.from(first, (value, i) => value + (i / COLUMNS) * 0.1);
    const out = besides(first, second, 0.01);
    expect(out[5]).toBe(first[5]);
    expect(out[COLUMNS - 1]).toBe(second[COLUMNS - 1]);
    const jumps = [...out].slice(1).map((value, i) => value - out[i]);
    expect(Math.max(...jumps)).toBeLessThan(0.002);
  });

  it('separates labels that would overlap and leaves the others alone', () => {
    expect(spreadLabels(0.6, 0.2, 0.1)).toEqual([0.6, 0.2]);
    const [a, b] = spreadLabels(0.5, 0.48, 0.1);
    expect(a - b).toBeCloseTo(0.1);
  });

  it('stacks a crowded group in order, a full gap apart, and leaves loners', () => {
    const out = stackLabels([50, 10, 51, 52], 5);
    expect(out[1]).toBe(10);
    expect(out[0]).toBeCloseTo(46);
    expect(out[2]).toBeCloseTo(51);
    expect(out[3]).toBeCloseTo(56);
  });
});
