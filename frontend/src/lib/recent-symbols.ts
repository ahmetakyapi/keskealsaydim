import { baseSymbol } from './symbols';

export interface RecentSymbol {
  symbol: string;
  name: string;
}

const KEY = 'ka-recent';
const LIMIT = 6;

const isRecent = (item: unknown): item is RecentSymbol =>
  typeof (item as RecentSymbol | null)?.symbol === 'string' &&
  typeof (item as RecentSymbol).name === 'string';

/** The shares looked at last in this browser, newest first. */
export function recentSymbols(): RecentSymbol[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(kept) ? kept.filter(isRecent).slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}

export function rememberSymbol({ symbol, name }: RecentSymbol): void {
  const others = recentSymbols().filter((item) => baseSymbol(item.symbol) !== baseSymbol(symbol));
  try {
    localStorage.setItem(KEY, JSON.stringify([{ symbol, name }, ...others].slice(0, LIMIT)));
  } catch {
    // A browser that keeps nothing starts with the watchlist instead.
  }
}

/** For signing out: the next person here must not see what the last one looked at. */
export function forgetRecentSymbols(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was kept in the first place.
  }
}
