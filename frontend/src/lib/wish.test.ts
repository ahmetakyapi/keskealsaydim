import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  amountWords,
  gapOf,
  gapWords,
  monthAnswer,
  periodStart,
  periodWords,
  rightWords,
  sellWords,
  verdictOf,
} from './wish';

describe('periodWords', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 24, 12));
  });
  afterEach(() => vi.useRealTimers());

  it('names a ready period that ends today', () => {
    expect(periodWords(periodStart(6), '2026-12-24')).toBe('6 ay önce');
    expect(periodWords(periodStart(36), '2026-12-24')).toBe('3 yıl önce');
  });

  it('says the day itself for any other start', () => {
    expect(periodWords('2023-01-02', '2026-12-24')).toBe('2 Ocak 2023 günü');
  });

  it('names the day once the period no longer ends today', () => {
    expect(periodWords(periodStart(12), '2026-10-03')).toBe('24 Aralık 2025 günü');
  });
});

describe('amountWords', () => {
  it('writes money without kuruş and a quantity with its unit', () => {
    expect(amountWords(10_000, 'MONEY')).toBe('₺10.000');
    expect(amountWords(12, 'QUANTITY')).toBe('12 adet');
  });

  it('has a word for a missing amount', () => {
    expect(amountWords(Number.NaN, 'MONEY')).toBe('bir tutar');
    expect(amountWords(0, 'QUANTITY')).toBe('bir tutar');
  });
});

describe('sellWords', () => {
  it('is silent about a period that ran until it was asked', () => {
    expect(sellWords('2026-10-02', '2026-10-04T09:00:00Z')).toBeNull();
  });

  it('names the selling day someone chose', () => {
    expect(sellWords('2021-01-04', '2026-10-04T09:00:00Z')).toBe('4 Ocak 2021 günü');
  });
});

describe('verdictOf', () => {
  it('names a missed gain', () => {
    expect(verdictOf(12_544, 16_276, 'THYAO')).toEqual({
      figure: '₺3.732',
      line: 'daha fazlanız olurdu.',
      relief: null,
    });
  });

  it('never prints a minus sign: the words carry the direction', () => {
    expect(verdictOf(10_367, 8_703, 'GARAN')).toEqual({
      figure: '₺1.664',
      line: 'daha azınız olurdu.',
      relief: 'İyi ki GARAN almışsınız.',
    });
  });

  it('speaks in the first person on a shared page', () => {
    expect(verdictOf(10_367, 8_703, 'GARAN', { voice: 'me' })).toEqual({
      figure: '₺1.664',
      line: 'daha azım olurdu.',
      relief: 'İyi ki GARAN almışım.',
    });
  });

  it('says what a day in the past would have meant', () => {
    expect(verdictOf(12_111, 18_280, 'THYAO', { thatDay: true }).line).toBe(
      'daha fazlanız olurdu, o gün satsaydınız.'
    );
    // On its first day both are worth the same; that is a figure, not a verdict.
    expect(verdictOf(10_000, 10_000, 'THYAO', { thatDay: true }).figure).toBe('₺0');
  });

  it('calls two nearly equal results the same, and still says the difference', () => {
    expect(verdictOf(20_000, 20_120, 'THYAO')).toEqual({
      figure: 'Fark Etmezmiş',
      line: '₺120 daha fazlanız olurdu.',
      relief: null,
    });
    expect(verdictOf(20_000, 20_000, 'THYAO').line).toBe('İkisi de aynı yere çıktı.');
  });
});

describe('the gap', () => {
  it('is the difference of the two sums as they are printed', () => {
    // ₺12.544 and ₺16.276 stand under it.
    expect(verdictOf(12_543.6, 16_276.4, 'THYAO').figure).toBe('₺3.732');
    expect(gapOf(12_543.6, 16_276.4)).toBe(3_732);
  });
});

describe('gapWords', () => {
  it('says the direction in words and calls a hair the same', () => {
    expect(gapWords(21_000, 88_625)).toBe('₺67.625 daha fazla');
    expect(gapWords(12_031, 10_367)).toBe('₺1.664 daha az');
    expect(gapWords(20_000, 19_910)).toBe('Fark etmezmiş');
  });
});

describe('rightWords', () => {
  it('names the side that won the asked question, even against the majority', () => {
    expect(rightWords(92, 100, 200)).toBe('Keşke %92');
    expect(rightWords(30, 200, 100)).toBe('İyi Ki %70');
    expect(rightWords(30, 100, 200)).toBe('Keşke %30');
  });
});

describe('monthAnswer', () => {
  const aselsan = { symbol: 'ASELS.IS', name: 'Aselsan', currency: 'TRY', hidden: false };
  const said = (input: Parameters<typeof monthAnswer>[0]) => {
    const { lead, result } = monthAnswer(input);
    return `${lead} ${result}`;
  };

  it('answers a share in lira, up, down and flat', () => {
    expect(said({ ...aselsan, month: [100, 90, 116.41] })).toBe(
      '1 ay önce ₺10.000 ile Aselsan alsaydınız bugün ₺11.641 olurdu.'
    );
    expect(said({ ...aselsan, month: [100, 83.62] })).toMatch(/bugün ₺8\.362 olurdu\.$/);
    expect(said({ ...aselsan, month: [100, 100] })).toMatch(/bugün ₺10\.000 olurdu\.$/);
  });

  it('answers another currency in that currency', () => {
    const apple = { symbol: 'AAPL', name: 'Apple', currency: 'USD', hidden: false };
    expect(said({ ...apple, month: [200, 208.4] })).toBe(
      '1 ay önce $1.000 ile Apple alsaydınız bugün $1.042 olurdu.'
    );
  });

  it('says what you have, in your colour', () => {
    const held = { quantity: 120, value: 40_830.4, stale: false };
    const yours = { symbol: 'THYAO', name: 'Türk Hava Yolları', hidden: false, held };
    expect(monthAnswer(yours)).toEqual({
      lead: 'Portföyünüzde 120 adet Türk Hava Yolları var,',
      result: 'bugün ₺40.830 ediyor.',
      tone: 'a',
    });
    expect(monthAnswer({ ...yours, held: { ...held, stale: true } }).result).toBe(
      'bugünkü değeri alınamadı.'
    );
    expect(said({ ...yours, hidden: true })).toBe('Portföyünüzde Türk Hava Yolları var.');
    expect(said({ ...yours, hidden: true })).not.toMatch(/\d/);
  });

  it('gives an index, a rate and gold in percent', () => {
    const index = { symbol: 'XU100.IS', name: 'BIST 100', hidden: false };
    expect(said({ ...index, month: [100, 104.2] })).toBe('BIST 100 son 1 ayda %4,20 arttı.');
    expect(said({ ...index, month: [100, 95.8] })).toBe('BIST 100 son 1 ayda %4,20 geriledi.');
    expect(said({ ...index, month: [100, 100.04] })).toBe('BIST 100 son 1 ayda yerinde saydı.');
  });

  it('says so when there is no month', () => {
    expect(said(aselsan)).toBe('Aselsan son 1 ay verisi alınamadı.');
    expect(said({ ...aselsan, month: [12] })).toBe('Aselsan son 1 ay verisi alınamadı.');
    expect(said({ ...aselsan, month: [0, 12] })).toBe('Aselsan son 1 ay verisi alınamadı.');
  });

  it('uses the symbol where the name would not fit', () => {
    const long = { symbol: 'TKC', name: 'Turkcell Iletisim Hizmetleri AS', currency: 'USD' };
    expect(monthAnswer({ ...long, hidden: false, month: [1, 1] }).lead).toBe(
      '1 ay önce $1.000 ile TKC alsaydınız'
    );
  });
});
