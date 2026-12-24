import { describe, expect, it } from 'vitest';
import { companyName, describeSymbol, displaySymbol, markTone, monogramOf } from './symbols';

describe('displaySymbol', () => {
  it('drops the Borsa İstanbul suffix from equities', () => {
    expect(displaySymbol('THYAO.IS')).toBe('THYAO');
    expect(displaySymbol('AAPL')).toBe('AAPL');
  });

  it('names futures, FX pairs and indices in Turkish', () => {
    expect(displaySymbol('GC=F')).toBe('Altın');
    expect(displaySymbol('USDTRY=X')).toBe('USD/TRY');
    expect(displaySymbol('^IXIC')).toBe('Nasdaq');
  });

  it('finds an index even without its suffix', () => {
    expect(displaySymbol('XU100')).toBe('BIST 100');
  });
});

describe('describeSymbol', () => {
  it('replaces Yahoo’s clipped English names for known instruments', () => {
    expect(describeSymbol('BZ=F', 'Brent Crude Oil Last Day Financ')).toBe('Varil, vadeli, dolar');
  });

  it('keeps the quote’s own name for everything else', () => {
    expect(describeSymbol('ASELS.IS', 'Aselsan')).toBe('Aselsan');
  });
});

describe('companyName', () => {
  it('writes Yahoo’s unaccented capitals the way the company does', () => {
    expect(companyName('ISCTR.IS', 'IS BANKASI (C)')).toBe('İş Bankası');
    expect(companyName('THYAO', 'TURK HAVA YOLLARI')).toBe('Türk Hava Yolları');
  });

  it('keeps the provider’s name for a company it does not know', () => {
    expect(companyName('KO', 'The Coca-Cola Company')).toBe('The Coca-Cola Company');
    expect(companyName('XYZ', '  ')).toBe('XYZ');
  });
});

describe('monogram', () => {
  it('uses the readable label and capitalises the Turkish way', () => {
    expect(monogramOf('THYAO.IS')).toBe('TH');
    expect(monogramOf('GC=F')).toBe('AL');
    expect(monogramOf('^GSPC')).toBe('SP');
  });

  it('gives a stock the same tone with and without its suffix', () => {
    expect(markTone('ASELS.IS')).toBe(markTone('ASELS'));
  });
});
