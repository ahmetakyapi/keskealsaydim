import { describe, expect, it } from 'vitest';
import { hslToRgb, labToCss, mixLab, tokenToLab } from './oklab';

const rgb = (css: string) => css.match(/\d+/g)!.map(Number);

describe('oklab', () => {
  it('reads a colour the way index.css writes it', () => {
    expect(hslToRgb('0 100% 50%').map(Math.round)).toEqual([1, 0, 0]);
    expect(hslToRgb(' 220 6% 7% ')[2]).toBeCloseTo(0.0742, 3);
  });

  it('comes back to the colour it started from', () => {
    for (const [token, want] of [
      ['0 0% 100%', [255, 255, 255]],
      ['30 95% 45.4%', [226, 116, 6]],
      ['227 35% 19.7%', [33, 40, 68]],
    ] as const)
      rgb(labToCss(tokenToLab(token))).forEach((channel, i) =>
        expect(Math.abs(channel - want[i])).toBeLessThanOrEqual(1)
      );
  });

  it('keeps amber and slate from meeting in mud: the middle is as light as both say', () => {
    const [amber, slate] = [tokenToLab('43 100% 66%'), tokenToLab('226 28% 31%')];
    const middle = mixLab(amber, slate, 0.5);
    expect(middle[0]).toBeCloseTo((amber[0] + slate[0]) / 2, 6);
    expect(mixLab(amber, slate, 0)).toEqual(amber);
    expect(mixLab(amber, slate, 1)).toEqual(slate);
  });
});
