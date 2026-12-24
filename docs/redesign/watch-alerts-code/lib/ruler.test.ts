import { describe, expect, it } from 'vitest';
import { rulerLabels } from './ruler';

const names = (...args: Parameters<typeof rulerLabels>) =>
  rulerLabels(...args).map((stop) => stop.label);

describe('rulerLabels', () => {
  it('drops the least useful label first when the lane is narrow', () => {
    expect(names(614, 365)).toEqual(['1 Yıl', '6 Ay', '3 Ay', '1 Ay', '1 Hafta', 'Bugün']);
    expect(names(324, 365)).toEqual(['1 Yıl', '6 Ay', '3 Ay', '1 Ay', 'Bugün']);
    expect(names(202, 365, { gap: 14, openRight: true })).toEqual([
      '1 Yıl',
      '6 Ay',
      '1 Ay',
      'Bugün',
    ]);
  });

  it('starts at two years when somebody has watched that long', () => {
    expect(names(614, 730)[0]).toBe('2 Yıl');
  });
});
