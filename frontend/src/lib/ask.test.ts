import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  answersTo,
  faultIn,
  missingIn,
  questionOf,
  readQuestion,
  type Question,
  writeQuestion,
} from './ask';

const read = (query: string) => readQuestion(new URLSearchParams(query));
const back = (question: Question) => readQuestion(new URLSearchParams(writeQuestion(question)));

describe('the question in the address bar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 24, 12));
  });
  afterEach(() => vi.useRealTimers());

  const asked: Question = {
    symbolA: 'THYAO',
    symbolB: 'ASELS',
    startDate: '2023-12-24',
    endDate: '2026-12-24',
    amount: 2.5,
    amountType: 'QUANTITY',
  };

  it('comes back the way it was asked', () => {
    expect(back(asked)).toEqual(asked);
    const own = { ...asked, startDate: '2025-12-26', endDate: '2026-06-01', amount: 10_000 };
    expect(back(own)).toEqual(own);
  });

  it('keeps a ready period as a period, so the link moves on with the calendar', () => {
    expect(writeQuestion(asked).since).toBe('36m');
    expect(writeQuestion(asked)).not.toHaveProperty('until');
  });

  it('reads the links sent before: the trading days next to the asked ones', () => {
    const old = read('a=THYAO&b=ASELS&from=2025-12-26&to=2026-12-23&amount=10000');
    expect([old.startDate, old.endDate]).toEqual(['2025-12-24', '2026-12-24']);
    const closed = read('a=THYAO&b=ASELS&from=2020-01-02&to=2021-01-04');
    expect([closed.startDate, closed.endDate]).toEqual(['2020-01-02', '2021-01-04']);
  });

  it('falls back to a year and ten thousand lira for what it cannot read', () => {
    expect(read('a=THYAO&since=dün&amount=-3')).toEqual({
      ...asked,
      symbolB: '',
      startDate: '2025-12-24',
      amount: 10_000,
      amountType: 'MONEY',
    });
  });

  it('lets a wish saved until its own day run until today', () => {
    const wish = { ...asked, startDate: '2023-06-01', endDate: '2026-10-02' };
    expect(questionOf(wish, '2026-10-04').endDate).toBe('2026-12-24');
    expect(questionOf({ ...wish, endDate: '2025-01-03' }, '2026-10-04').endDate).toBe('2025-01-03');
  });

  it('knows what is missing', () => {
    expect(missingIn(asked)).toBeNull();
    expect(missingIn({ ...asked, symbolB: '' })).toBe('b');
    expect(missingIn({ ...asked, symbolB: 'THYAO.IS' })).toBe('same');
    expect(missingIn({ ...asked, startDate: '2026-12-24' })).toBe('period');
    expect(missingIn({ ...asked, endDate: '2026-12-25' })).toBe('period');
    expect(missingIn({ ...asked, amount: Number.NaN })).toBe('amount');
  });
});

describe('answersTo', () => {
  const question = {
    symbolA: 'THYAO',
    symbolB: 'ASELS',
    startDate: '2024-01-06',
    endDate: '2025-06-08',
    amount: 10_000,
    amountType: 'MONEY' as const,
  };
  // The Saturday was answered from Monday on, the Sunday up to Friday.
  const stored = {
    ...question,
    symbolA: 'THYAO.IS',
    startDate: '2024-01-08',
    endDate: '2025-06-06',
    createdAt: '2026-02-01T10:00:00Z',
  };

  it('knows the wish it already stored', () => {
    expect(answersTo(question, stored)).toBe(true);
  });

  it('does not take another amount, share or period for it', () => {
    expect(answersTo({ ...question, amount: 20_000 }, stored)).toBe(false);
    expect(answersTo({ ...question, symbolB: 'GC=F' }, stored)).toBe(false);
    expect(answersTo({ ...question, startDate: '2023-01-06' }, stored)).toBe(false);
    expect(answersTo({ ...question, endDate: '2025-09-01' }, stored)).toBe(false);
  });
});

describe('faultIn', () => {
  const question = {
    symbolA: 'THYAO',
    symbolB: 'ASELS',
    startDate: '2024-01-06',
    endDate: '2025-06-08',
    amount: 10_000,
    amountType: 'MONEY' as const,
  };

  it('finds the word that has no prices', () => {
    expect(faultIn('Sembol için veri bulunamadı: ASELS', question)).toBe('b');
    expect(faultIn('Sembol için veri bulunamadı: THYAO.IS', question)).toBe('a');
  });

  it('blames the period when there are too few days in it', () => {
    expect(faultIn('İki sembolün ortak işlem günü bulunamadı', question)).toBe('period');
  });

  it('blames nothing when the server is only down', () => {
    expect(faultIn('Kur verisi alınamadı, lütfen tekrar deneyin', question)).toBeNull();
  });
});
