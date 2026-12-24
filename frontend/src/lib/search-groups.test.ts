import { describe, expect, it } from 'vitest';
import {
  completionOf,
  localMatches,
  meantBy,
  restingGroups,
  restOf,
  withServerResults,
  type SearchEntry,
} from './search-groups';
import { KNOWN_SYMBOLS } from './symbols';

const entry = (symbol: string, name = ''): SearchEntry => ({ symbol, name });
const entries = (...symbols: string[]) => symbols.map((symbol) => entry(symbol));
const symbolsOf = (list: SearchEntry[]) => list.map((item) => item.symbol);
const known = KNOWN_SYMBOLS.map((symbol) => entry(symbol));
const find = (query: string) => symbolsOf(localMatches(known, query));

describe('completionOf', () => {
  it('fills in the rest, spaces included', () => {
    expect(completionOf('Türk Hava Yolları', 'türk')).toBe(' Hava Yolları');
    expect(completionOf('Türk Hava Yolları', 'türk ')).toBe('Hava Yolları');
    expect(completionOf('Türk Hava Yolları', 'TURK HAVA')).toBe(' Yolları');
  });

  it('does not swallow a space that is not in the name', () => {
    expect(completionOf('Aselsan', 'as')).toBe('elsan');
    expect(completionOf('Aselsan', 'as ')).toBe('');
  });

  it('reads the four Turkish i letters as one', () => {
    expect(completionOf('İş Bankası', 'I')).toBe('ş Bankası');
    expect(completionOf('İş Bankası', 'ıs')).toBe(' Bankası');
    expect(completionOf('Işık', 'İŞ')).toBe('ık');
  });

  it('understands a letter typed as two code points', () => {
    expect(completionOf('Şişecam', 's\u0327is')).toBe('ecam');
  });

  it('has the whole name for no query and nothing for another one', () => {
    expect(completionOf('Aselsan', '')).toBe('Aselsan');
    expect(completionOf('Aselsan', 'aselsana')).toBe('');
    expect(completionOf('Aselsan', 'san')).toBe('');
  });
});

describe('restOf', () => {
  it('completes the symbol where the name begins differently', () => {
    expect(restOf(entry('THYAO.IS'), 'thy')).toBe('AO');
    expect(restOf(entry('THYAO.IS'), 'tü')).toBe('rk Hava Yolları');
    expect(restOf(entry('GC=F'), 'al')).toBe('tın');
  });
});

describe('localMatches', () => {
  it('folds Turkish letters both ways', () => {
    expect(find('sise')).toEqual(['SISE.IS']);
    expect(find('ŞİŞE')).toEqual(['SISE.IS']);
    expect(find('İŞ')[0]).toBe('ISCTR.IS');
    expect(find('ıs')[0]).toBe('ISCTR.IS');
    expect(symbolsOf(localMatches([entry('ISPX', 'Isparta')], 'ısp'))).toEqual(['ISPX']);
  });

  it('puts the symbol first, then the start of a word, then the rest', () => {
    const list = [entry('XBAS', 'x'), entry('KO', 'Kas As'), entry('ASX', 'y'), entry('AS', 'z')];
    expect(symbolsOf(localMatches(list, 'as'))).toEqual(['AS', 'ASX', 'KO', 'XBAS']);
  });

  it('finds gold, the dollar and an index by the words people use', () => {
    expect(find('altın')).toContain('GC=F');
    expect(find('dolar')[0]).toBe('USDTRY=X');
    expect(find('bist')[0]).toBe('XU100.IS');
  });

  it('lists a share once, in the spelling met first', () => {
    expect(symbolsOf(localMatches(entries('ASELS', 'ASELS.IS'), 'as'))).toEqual(['ASELS']);
  });
});

describe('withServerResults', () => {
  const local = entries('ASELS.IS', 'SASA.IS');

  it('adds below and never reorders', () => {
    const server = entries('SASA', 'ASTOR.IS', 'ASELS', 'ASML');
    expect(symbolsOf(withServerResults(local, server, 'as'))).toEqual([
      'ASELS.IS',
      'SASA.IS',
      'ASTOR.IS',
      'ASML',
    ]);
  });

  it('keeps of an earlier answer only what still matches', () => {
    const server = entries('ASTOR.IS', 'ASML');
    expect(symbolsOf(withServerResults([], server, 'ast', true))).toEqual(['ASTOR.IS']);
  });

  it('leaves out nameless fund ids', () => {
    expect(withServerResults([], entries('0P0001RGUO.F'), 'türk')).toEqual([]);
  });
});

describe('restingGroups', () => {
  const featured = { title: 'Öne Çıkanlar', entries: entries('GC=F', 'THYAO') };

  it('shows a share in the first group only, four a group', () => {
    const groups = restingGroups(
      [
        { title: 'a', entries: entries('THYAO.IS', 'A', 'B', 'C', 'D') },
        { title: 'b', entries: entries('THYAO', 'D') },
        { title: 'c', entries: entries('A') },
      ],
      featured
    );
    expect(groups.map((group) => symbolsOf(group.entries))).toEqual([
      ['THYAO.IS', 'A', 'B', 'C'],
      ['D'],
    ]);
  });

  it('offers the known names to a new account', () => {
    expect(restingGroups([{ title: 'a', entries: [] }], featured)).toEqual([featured]);
  });
});

describe('meantBy', () => {
  it('takes the symbol as typed before the first row', () => {
    expect(meantBy(entries('ASML', 'ASELS.IS'), 'asels')?.symbol).toBe('ASELS.IS');
    expect(meantBy(entries('ASML', 'ASELS.IS'), 'a')?.symbol).toBe('ASML');
    expect(meantBy([], 'a')).toBeUndefined();
  });
});
