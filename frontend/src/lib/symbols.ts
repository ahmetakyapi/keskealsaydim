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
  /** What people call it when they wish they had bought it. */
  name?: string;
}

const INSTRUMENTS: Record<string, InstrumentLabel> = {
  'XU100.IS': { label: 'BIST 100', description: 'Borsa İstanbul 100 endeksi' },
  'XU030.IS': { label: 'BIST 30', description: 'Borsa İstanbul 30 endeksi' },
  '^GSPC': { label: 'S&P 500', description: "ABD'nin 500 büyük şirketi" },
  '^IXIC': { label: 'Nasdaq', description: 'Nasdaq bileşik endeksi' },
  'USDTRY=X': { label: 'USD/TRY', description: 'Dolar kuru', name: 'Dolar' },
  'EURTRY=X': { label: 'EUR/TRY', description: 'Euro kuru', name: 'Euro' },
  'GBPTRY=X': { label: 'GBP/TRY', description: 'Sterlin kuru', name: 'Sterlin' },
  'GC=F': { label: 'Altın', description: 'Ons, vadeli, dolar', name: 'Altın' },
  'SI=F': { label: 'Gümüş', description: 'Ons, vadeli, dolar', name: 'Gümüş' },
  'BZ=F': { label: 'Brent Petrol', description: 'Varil, vadeli, dolar', name: 'Petrol' },
};

function lookup(symbol: string): InstrumentLabel | undefined {
  const key = symbol.trim().toUpperCase();
  return INSTRUMENTS[key] ?? INSTRUMENTS[`${key}.IS`];
}

/** Short label for a symbol: "Altın" for GC=F, "THYAO" for THYAO.IS. */
export function displaySymbol(symbol: string): string {
  return lookup(symbol)?.label ?? symbol.trim().replace(/\.IS$/i, '');
}

/** The thing itself rather than its quote: "Dolar" where `displaySymbol` says "USD/TRY". */
export function assetName(symbol: string): string {
  return lookup(symbol)?.name ?? displaySymbol(symbol);
}

/** The same in the middle of a sentence: "keşke altın alsaydım", but "BIST 100" and "THYAO". */
export function spokenName(symbol: string): string {
  return lookup(symbol)?.name?.toLocaleLowerCase('tr-TR') ?? displaySymbol(symbol);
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
const TURKISH: Record<string, string> = {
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
};
const AMERICAN: Record<string, string> = {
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
const COMPANIES: Record<string, string> = { ...TURKISH, ...AMERICAN };

/** Everything the app can name without asking the server. */
export const KNOWN_SYMBOLS: readonly string[] = [
  ...Object.keys(INSTRUMENTS),
  ...Object.keys(TURKISH).map((symbol) => `${symbol}.IS`),
  ...Object.keys(AMERICAN),
];

/** What most people wish they had bought instead of a share. */
export const REFUGES: readonly string[] = ['GC=F', 'USDTRY=X', 'XU100.IS'];

/** Shares everybody has heard of, for a list with nothing better to offer. */
export const QUICK: readonly string[] = [
  'THYAO',
  'ASELS',
  'GARAN',
  'BIMAS',
  'TUPRS',
  'EREGL',
  'AAPL',
  'NVDA',
  'SISE',
];

/** An index, a currency or a commodity: something with a level, not a company. */
export const isInstrument = (symbol: string): boolean =>
  /[\^=]/.test(symbol) || lookup(symbol) !== undefined;

/** Readable company or instrument name; unknown symbols keep their own. */
export function companyName(symbol: string, fallback?: string): string {
  const instrument = lookup(symbol);
  if (instrument) return instrument.description;
  const known = COMPANIES[symbol.trim().toUpperCase().replace(/\.IS$/, '')];
  return known ?? (fallback?.trim() || displaySymbol(symbol));
}

/** The name as it stands in a sentence: "Türk Hava Yolları", "Altın", "BIST 100". */
export function sentenceName(symbol: string, fallback?: string): string {
  return lookup(symbol) ? assetName(symbol) : companyName(symbol, fallback);
}

/** The currency a known share trades in, before any price has arrived. */
export function currencyOfShare(symbol: string, exchange = ''): string | undefined {
  if (isInstrument(symbol)) return undefined;
  if (/\.IS$/i.test(symbol) || /^(BIST|IST|Istanbul)$/i.test(exchange)) return 'TRY';
  const american = /^(nasdaq|nyse|n[mgc]m|nms|nyq)/i.test(exchange);
  return american || baseSymbol(symbol) in AMERICAN ? 'USD' : undefined;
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
