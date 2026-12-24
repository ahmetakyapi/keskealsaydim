import { describe, expect, it } from 'vitest';
import {
  assetName,
  companyName,
  currencyOfShare,
  describeSymbol,
  displaySymbol,
  isInstrument,
  monogramOf,
  sentenceName,
  spokenName,
} from './symbols';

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

describe('assetName and spokenName', () => {
  it('names the thing rather than its quote', () => {
    expect(assetName('USDTRY=X')).toBe('Dolar');
    expect(assetName('XU100.IS')).toBe('BIST 100');
    expect(assetName('THYAO.IS')).toBe('THYAO');
  });

  it('lowers only names that are ordinary words, the Turkish way', () => {
    expect(spokenName('GC=F')).toBe('altın');
    expect(spokenName('SI=F')).toBe('gümüş');
    expect(spokenName('XU100.IS')).toBe('BIST 100');
    expect(spokenName('ASELS')).toBe('ASELS');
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
});

describe('sentenceName', () => {
  it('is the company for a share and the thing itself for the rest', () => {
    expect(sentenceName('ASELS.IS', 'ASELSAN')).toBe('Aselsan');
    expect(sentenceName('GC=F', 'Gold Dec 26')).toBe('Altın');
    expect(sentenceName('XU100.IS')).toBe('BIST 100');
  });
});

describe('currencyOfShare', () => {
  it('knows Borsa İstanbul and the American exchanges, and leaves the rest open', () => {
    expect(currencyOfShare('ARCLK.IS')).toBe('TRY');
    expect(currencyOfShare('TCELL', 'BIST')).toBe('TRY');
    expect(currencyOfShare('AAPL')).toBe('USD');
    expect(currencyOfShare('KO', 'NYQ')).toBe('USD');
    expect(currencyOfShare('TRK.WA', 'WSE')).toBeUndefined();
  });

  it('has none for what is not a share', () => {
    expect(isInstrument('XU100.IS')).toBe(true);
    expect(isInstrument('EURUSD=X')).toBe(true);
    expect(currencyOfShare('XU100.IS')).toBeUndefined();
    expect(currencyOfShare('GC=F', 'NYSE')).toBeUndefined();
  });
});
