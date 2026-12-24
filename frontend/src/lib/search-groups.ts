/**
 * What the share search lists, and in which order. Pure, so that Turkish
 * letters, duplicates and the order of late answers can be tested.
 */
import { assetName, baseSymbol, companyName, displaySymbol, sentenceName } from './symbols';
import { foldTurkish } from './utils';

export interface SearchEntry {
  symbol: string;
  /** The name it came with; the interface writes the app's own name where it has one. */
  name: string;
  exchange?: string;
  currency?: string;
}

export interface SearchGroup {
  /** Absent for matches: what was typed is their title. */
  title?: string;
  entries: SearchEntry[];
}

const GROUP_SIZE = 4;
/** More than this is not read; a further letter narrows it better. */
const LOCAL_LIMIT = 8;

/** `foldTurkish`, letter by letter: keeps spaces, so positions stay comparable. */
const foldLetters = (text: string) =>
  Array.from(text.normalize('NFC'), (letter) => foldTurkish(letter) || ' ');

/** The rest of `name` after what was typed, or nothing if it does not begin that way. */
export function completionOf(name: string, query: string): string {
  const typed = foldLetters(query);
  const letters = foldLetters(name);
  return typed.length <= letters.length && typed.every((letter, i) => letter === letters[i])
    ? Array.from(name.normalize('NFC')).slice(typed.length).join('')
    : '';
}

/** The grey words after the caret: the entry's name, or else its symbol, completed. */
export function restOf(entry: SearchEntry, query: string): string {
  const name = sentenceName(entry.symbol, entry.name);
  return completionOf(name, query) || completionOf(displaySymbol(entry.symbol), query);
}

/** 0 the symbol itself, 1 its start, 2 a word's start, 3 anywhere, -1 not at all. */
function rankOf({ symbol, name }: SearchEntry, query: string): number {
  const typed = foldTurkish(query);
  const ticker = foldTurkish(baseSymbol(symbol));
  const names = [displaySymbol(symbol), assetName(symbol), companyName(symbol, name), name];
  const text = names.map(foldTurkish).join(' ');
  if (ticker === typed) return 0;
  if (ticker.startsWith(typed)) return 1;
  if (` ${text}`.includes(` ${typed}`)) return 2;
  return ticker.includes(typed) || text.includes(typed) ? 3 : -1;
}

/** The first of each share, whichever of its two spellings comes first. */
export function withoutRepeats(entries: SearchEntry[], seen = new Set<string>()): SearchEntry[] {
  return entries.filter(({ symbol }) => {
    const key = baseSymbol(symbol);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** What the browser already knows, best match first and otherwise in the order given. */
export function localMatches(known: SearchEntry[], query: string): SearchEntry[] {
  return withoutRepeats(known)
    .map((entry) => ({ entry, rank: rankOf(entry, query) }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, LOCAL_LIMIT)
    .map(({ entry }) => entry);
}

/** Fund ids without a name, which nobody means when typing letters. */
const isNameless = ({ symbol }: SearchEntry) => /^0P/.test(symbol);

/**
 * The server's results under the local ones: a late answer adds rows, it never
 * moves the ones being read. `stale` answers belong to an earlier query, so
 * only what still matches is kept.
 */
export function withServerResults(
  local: SearchEntry[],
  server: SearchEntry[],
  query: string,
  stale = false
): SearchEntry[] {
  const more = server.filter(
    (entry) => !isNameless(entry) && (!stale || rankOf(entry, query) >= 0)
  );
  return withoutRepeats([...local, ...more]);
}

/** Before anything is typed. A share stands in the first group that has it. */
export function restingGroups(
  own: Array<{ title: string; entries: SearchEntry[] }>,
  featured: { title: string; entries: SearchEntry[] }
): SearchGroup[] {
  const seen = new Set<string>();
  const groups = own
    .map(({ title, entries }) => ({
      title,
      entries: withoutRepeats(entries.filter((entry) => !seen.has(baseSymbol(entry.symbol))))
        .slice(0, GROUP_SIZE)
        .map((entry) => {
          seen.add(baseSymbol(entry.symbol));
          return entry;
        }),
    }))
    .filter(({ entries }) => entries.length > 0);
  return groups.length > 0 ? groups : [featured];
}

/** What Enter means when it came before the results: the symbol typed, or the first. */
export function meantBy(entries: SearchEntry[], query: string): SearchEntry | undefined {
  return entries.find((entry) => rankOf(entry, query) === 0) ?? entries[0];
}
