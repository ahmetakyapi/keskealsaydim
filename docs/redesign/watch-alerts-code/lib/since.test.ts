import { describe, expect, it } from 'vitest';
import { readSince, sinceWords } from './since';

const TODAY = '2026-12-24';
const read = (value: string | null) => readSince(value, '2024-12-24', TODAY);

describe('since', () => {
  it('writes the word of the slot', () => {
    expect(sinceWords('added', TODAY)).toBe('izlemeye aldığım gün');
    expect(sinceWords('3m', TODAY)).toBe('3 ay önce');
    expect(sinceWords('2026-10-22', TODAY)).toBe('22 Ekim günü');
    expect(sinceWords('2025-10-22', TODAY)).toBe('22 Ekim 2025 günü');
  });

  it('falls back to the added day for anything it cannot read', () => {
    expect(read('2026-10-22')).toBe('2026-10-22');
    for (const value of [null, 'x', '2026-02-31', '2019-01-01', TODAY])
      expect(read(value)).toBe('added');
  });
});
