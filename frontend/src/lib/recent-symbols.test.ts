import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetRecentSymbols, recentSymbols, rememberSymbol } from './recent-symbols';

const remember = (...symbols: string[]) =>
  symbols.forEach((symbol) => rememberSymbol({ symbol, name: symbol }));
const kept = () => recentSymbols().map((item) => item.symbol);

function fakeStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}

describe('recent symbols', () => {
  beforeEach(() => vi.stubGlobal('localStorage', fakeStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the newest first and a share only once, however it is written', () => {
    remember('THYAO.IS', 'ASELS.IS', 'THYAO');
    expect(kept()).toEqual(['THYAO', 'ASELS.IS']);
  });

  it('keeps six', () => {
    remember('A', 'B', 'C', 'D', 'E', 'F', 'G');
    expect(kept()).toEqual(['G', 'F', 'E', 'D', 'C', 'B']);
  });

  it('forgets everything on sign-out', () => {
    remember('A');
    forgetRecentSymbols();
    expect(kept()).toEqual([]);
  });

  it('reads damaged entries as nothing', () => {
    localStorage.setItem('ka-recent', '{"symbol":');
    expect(kept()).toEqual([]);
    localStorage.setItem('ka-recent', '[null, 4, {"symbol":"A"}, {"symbol":"B","name":"b"}]');
    expect(kept()).toEqual(['B']);
  });

  it('survives a storage that throws', () => {
    const refuse = () => {
      throw new Error('denied');
    };
    vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, removeItem: refuse });
    expect(() => remember('A')).not.toThrow();
    expect(() => forgetRecentSymbols()).not.toThrow();
    expect(kept()).toEqual([]);
  });
});
