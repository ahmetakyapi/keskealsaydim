import { formatDayMonth } from './format';

/** The day the wish starts from: the day each share was added, a named stop, or a date. */
export type Since = 'added' | '1w' | '1m' | '3m' | '6m' | '1y' | `${number}-${number}-${number}`;

const WORDS: Record<string, string> = {
  added: 'izlemeye aldığım gün',
  '1w': '1 hafta önce',
  '1m': '1 ay önce',
  '3m': '3 ay önce',
  '6m': '6 ay önce',
  '1y': '1 yıl önce',
};

/** The words of the sentence's slot. */
export function sinceWords(since: string, today: string): string {
  return WORDS[since] ?? `${formatDayMonth(since, today)} günü`;
}

/** `?since=` as typed by anyone: an unknown word or an impossible day is `added`. */
export function readSince(value: string | null, oldest: string, today: string): Since {
  if (value && value in WORDS) return value as Since;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') ? (value as string) : '';
  const real =
    day &&
    !Number.isNaN(Date.parse(day)) &&
    new Date(Date.parse(day)).toISOString().startsWith(day);
  return real && day >= oldest && day < today ? (day as Since) : 'added';
}
