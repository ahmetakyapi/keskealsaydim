/**
 * Readable labels for the market overview's non-equity instruments.
 *
 * Yahoo's tickers for indices, FX and futures (`^IXIC`, `GC=F`, `BZ=F`) mean
 * nothing to most readers, and their own names are clipped English
 * ("Brent Crude Oil Last Day Financ"). Equities keep their ticker, minus the
 * `.IS` suffix the API uses for Borsa İstanbul.
 */

interface InstrumentLabel {
  label: string;
  description: string;
}

const INSTRUMENTS: Record<string, InstrumentLabel> = {
  'XU100.IS': { label: 'BIST 100', description: 'Borsa İstanbul 100 endeksi' },
  'XU030.IS': { label: 'BIST 30', description: 'Borsa İstanbul 30 endeksi' },
  '^GSPC': { label: 'S&P 500', description: "ABD'nin 500 büyük şirketi" },
  '^IXIC': { label: 'Nasdaq', description: 'Nasdaq bileşik endeksi' },
  'USDTRY=X': { label: 'USD/TRY', description: 'Dolar kuru' },
  'EURTRY=X': { label: 'EUR/TRY', description: 'Euro kuru' },
  'GBPTRY=X': { label: 'GBP/TRY', description: 'Sterlin kuru' },
  'GC=F': { label: 'Altın', description: 'Ons, vadeli, dolar' },
  'SI=F': { label: 'Gümüş', description: 'Ons, vadeli, dolar' },
  'BZ=F': { label: 'Brent Petrol', description: 'Varil, vadeli, dolar' },
};

function lookup(symbol: string): InstrumentLabel | undefined {
  const key = symbol.trim().toUpperCase();
  return INSTRUMENTS[key] ?? INSTRUMENTS[`${key}.IS`];
}

/** Short label for a symbol: "Altın" for GC=F, "THYAO" for THYAO.IS. */
export function displaySymbol(symbol: string): string {
  return lookup(symbol)?.label ?? symbol.trim().replace(/\.IS$/i, '');
}

/** Secondary line under the label; falls back to the quote's own name. */
export function describeSymbol(symbol: string, fallbackName?: string): string {
  return lookup(symbol)?.description ?? fallbackName ?? '';
}

/**
 * Company names as people write them. Yahoo answers in clipped, unaccented
 * capitals ("IS BANKASI (C)", "TURK HAVA YOLLARI", "Alphabet Inc."), which
 * reads as a data dump next to the rest of the interface.
 */
const COMPANIES: Record<string, string> = {
  AKBNK: 'Akbank',
  ARCLK: 'Arçelik',
  ASELS: 'Aselsan',
  BIMAS: 'BİM',
  CCOLA: 'Coca-Cola İçecek',
  DOHOL: 'Doğan Holding',
  EKGYO: 'Emlak Konut GYO',
  ENKAI: 'Enka İnşaat',
  EREGL: 'Ereğli Demir Çelik',
  FROTO: 'Ford Otosan',
  GARAN: 'Garanti BBVA',
  HALKB: 'Halkbank',
  ISCTR: 'İş Bankası',
  KCHOL: 'Koç Holding',
  KOZAA: 'Koza Anadolu',
  KOZAL: 'Koza Altın',
  KRDMD: 'Kardemir',
  MGROS: 'Migros',
  PETKM: 'Petkim',
  PGSUS: 'Pegasus',
  SAHOL: 'Sabancı Holding',
  SASA: 'Sasa Polyester',
  SISE: 'Şişecam',
  TAVHL: 'TAV Havalimanları',
  TCELL: 'Turkcell',
  THYAO: 'Türk Hava Yolları',
  TOASO: 'Tofaş',
  TTKOM: 'Türk Telekom',
  TUPRS: 'Tüpraş',
  VAKBN: 'VakıfBank',
  YKBNK: 'Yapı Kredi',
  AAPL: 'Apple',
  AMD: 'AMD',
  AMZN: 'Amazon',
  AVGO: 'Broadcom',
  'BRK-B': 'Berkshire Hathaway',
  GOOGL: 'Alphabet',
  JPM: 'JPMorgan Chase',
  LLY: 'Eli Lilly',
  META: 'Meta',
  MSFT: 'Microsoft',
  NFLX: 'Netflix',
  NVDA: 'NVIDIA',
  TSLA: 'Tesla',
  TSM: 'TSMC',
  V: 'Visa',
};

/** Readable company or instrument name; unknown symbols keep their own. */
export function companyName(symbol: string, fallback?: string): string {
  const instrument = lookup(symbol);
  if (instrument) return instrument.description;
  const known = COMPANIES[symbol.trim().toUpperCase().replace(/\.IS$/, '')];
  return known ?? (fallback?.trim() || displaySymbol(symbol));
}

/** Identity shared by "THYAO" and "THYAO.IS", for lookups across endpoints. */
export function baseSymbol(symbol: string): string {
  return symbol.trim().toUpperCase().replace(/\.IS$/, '');
}

/** Two letters for the monogram tile: "TH" for THYAO, "SP" for the S&P 500. */
export function monogramOf(symbol: string): string {
  const letters = displaySymbol(symbol).replace(/[^\p{L}\p{N}]/gu, '');
  return letters.slice(0, 2).toLocaleUpperCase('tr-TR');
}

/** Stable tone (1–6) per symbol, so a stock keeps its colour everywhere. */
export function markTone(symbol: string): number {
  let hash = 7;
  for (const char of baseSymbol(symbol)) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  return (hash % 6) + 1;
}
