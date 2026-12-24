// Goes into lib/format.test.ts.
import { describe, expect, it } from 'vitest';
import { formatDayMonth } from './format';

describe('formatDayMonth', () => {
  it('adds the year only when it is another one', () => {
    expect(formatDayMonth('2026-10-22', '2026-12-24')).toBe('22 Ekim');
    expect(formatDayMonth('2025-10-22', '2026-01-02')).toBe('22 Ekim 2025');
    expect(formatDayMonth('2026-01-01', '2026-12-24')).toBe('1 Ocak');
  });
});
