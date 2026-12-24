import { describe, expect, it } from 'vitest';
import { legPrice } from './compare';

describe('legPrice', () => {
  it('turns the lira price back into the market’s own quote', () => {
    expect(legPrice(1437.96, 29.47, 'USD')).toBe('$48,79');
  });

  it('never puts a dollar sign on a lira price when the rate is unknown', () => {
    expect(legPrice(1437.96, undefined, 'USD')).toBe('₺1.437,96');
    expect(legPrice(1437.96, 0, 'USD')).toBe('₺1.437,96');
  });

  it('leaves Borsa İstanbul prices alone', () => {
    expect(legPrice(339.5, 1, 'TRY')).toBe('₺339,50');
  });
});
