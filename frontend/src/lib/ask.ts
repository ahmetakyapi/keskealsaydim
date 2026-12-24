import { TODAY_ISO } from './format';
import { baseSymbol } from './symbols';
import { PERIODS, periodOf, periodStart } from './wish';
import type { AmountType } from '@/types';

/** What is being asked: the sentence says it, the address bar keeps it, the answer is keyed by it. */
export interface Question {
  symbolA: string;
  symbolB: string;
  startDate: string;
  endDate: string;
  amount: number;
  amountType: AmountType;
}

export const FIRST_AMOUNT = 10_000;
/** Earlier than this there are no prices. */
export const FIRST_DAY = '1990-01-01';
/** Closer to a day than this still counts as that day: weekends and holidays. */
const FRESH_DAYS = 5;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 86_400_000);

/**
 * A stored comparison as the question it answered. The server keeps trading
 * days, so a start a few days after "1 yıl önce" is still "1 yıl önce", and an
 * end next to the day it was asked on is still "bugün".
 */
export function questionOf(
  stored: Omit<Question, 'endDate'> & { endDate?: string | null },
  askedOn = TODAY_ISO()
): Question {
  const { symbolA, symbolB, startDate, amount, amountType } = stored;
  const end = stored.endDate ?? askedOn;
  const open = daysBetween(end, askedOn) <= FRESH_DAYS;
  const ready = PERIODS.map((months) => periodStart(months)).find((start) => {
    const late = daysBetween(start, startDate);
    return late >= 0 && late <= FRESH_DAYS;
  });
  return {
    symbolA,
    symbolB,
    startDate: (open && ready) || startDate,
    endDate: open ? TODAY_ISO() : end,
    amount,
    amountType,
  };
}

/**
 * Whether a stored wish already answers this question. Its days are the trading
 * days the asked ones fell on, so they may differ by a weekend or a holiday.
 */
export function answersTo(
  question: Question,
  stored: Omit<Question, 'endDate'> & { endDate?: string | null; createdAt: string }
): boolean {
  const { endDate } = questionOf(stored, stored.createdAt.slice(0, 10));
  const late = daysBetween(question.startDate, stored.startDate);
  const early = daysBetween(endDate, question.endDate);
  return (
    baseSymbol(stored.symbolA) === baseSymbol(question.symbolA) &&
    baseSymbol(stored.symbolB) === baseSymbol(question.symbolB) &&
    stored.amount === question.amount &&
    stored.amountType === question.amountType &&
    late >= 0 &&
    late <= FRESH_DAYS &&
    early >= 0 &&
    early <= FRESH_DAYS
  );
}

export function readQuestion(params: URLSearchParams): Question {
  const today = TODAY_ISO();
  const day = (name: string) => {
    const value = params.get(name) ?? '';
    return DAY.test(value) && value <= today ? value : null;
  };
  const amount = Number(params.get('amount'));
  const asked = {
    symbolA: params.get('a') ?? params.get('symbol') ?? '',
    symbolB: params.get('b') ?? '',
    amount: Number.isFinite(amount) && amount > 0 ? amount : FIRST_AMOUNT,
    amountType: params.get('type') === 'QUANTITY' ? ('QUANTITY' as const) : ('MONEY' as const),
  };
  // `from` and `to` are links from before: the server's days, not the asked ones.
  const from = params.has('since') ? null : day('from');
  if (from) return questionOf({ ...asked, startDate: from, endDate: day('to') });
  const months = Number(/^(\d{1,3})m$/.exec(params.get('since') ?? '')?.[1] ?? 0);
  return {
    ...asked,
    startDate: day('since') ?? periodStart(months || 12),
    endDate: day('until') ?? today,
  };
}

/** A ready period is written as a period, so the link moves on with the calendar. */
export function writeQuestion(question: Question): Record<string, string> {
  const { symbolA, symbolB, startDate, endDate, amount, amountType } = question;
  const open = endDate === TODAY_ISO();
  const months = open ? periodOf(startDate) : null;
  return {
    a: symbolA,
    b: symbolB,
    since: months ? `${months}m` : startDate,
    ...(!open && { until: endDate }),
    amount: String(amount),
    ...(amountType === 'QUANTITY' && { type: amountType }),
  };
}

const LAST_ASKED = 'keske:last-asked';

/** The question someone left with, for the next time they come without one. */
export function lastAsked(): Question | null {
  try {
    const kept = localStorage.getItem(LAST_ASKED);
    const question = kept ? readQuestion(new URLSearchParams(kept)) : null;
    return question && missingIn(question) === null ? question : null;
  } catch {
    return null;
  }
}

export function keepAsked(question: Question): void {
  try {
    localStorage.setItem(LAST_ASKED, String(new URLSearchParams(writeQuestion(question))));
  } catch {
    // A browser that keeps nothing opens on the example next time.
  }
}

export type Missing = 'a' | 'b' | 'same' | 'period' | 'amount';

/** What keeps the question from being asked. */
export function missingIn({
  symbolA,
  symbolB,
  startDate,
  endDate,
  amount,
}: Question): Missing | null {
  if (!(startDate >= FIRST_DAY && startDate < endDate && endDate <= TODAY_ISO())) return 'period';
  if (!(amount > 0 && amount <= 1e12)) return 'amount';
  if (!symbolA) return 'a';
  if (!symbolB) return 'b';
  return baseSymbol(symbolA) === baseSymbol(symbolB) ? 'same' : null;
}

/**
 * Which word a refusal of the server is about, so that the page can offer the
 * picker that helps instead of trying the same thing again.
 */
export function faultIn(
  message: string,
  { symbolA, symbolB }: Question
): 'a' | 'b' | 'period' | null {
  const unknown = /veri bulunamadı: (\S+)/.exec(message)?.[1];
  if (unknown) {
    if (baseSymbol(unknown) === baseSymbol(symbolB)) return 'b';
    return baseSymbol(unknown) === baseSymbol(symbolA) ? 'a' : null;
  }
  return /işlem verisi yok|ortak işlem günü|geçerli fiyat/.test(message) ? 'period' : null;
}
