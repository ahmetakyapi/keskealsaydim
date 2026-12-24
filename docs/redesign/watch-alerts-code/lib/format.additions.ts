// Goes to the end of lib/format.ts.
import { TODAY_ISO } from './format';

/** "22 Ekim", with the year only when it is not this one. */
export function formatDayMonth(value: string | Date, today = TODAY_ISO()): string {
  // Local midnight: a bare `YYYY-MM-DD` would be read as UTC.
  const date =
    typeof value === 'string' && value.length === 10 ? new Date(`${value}T00:00`) : new Date(value);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    ...(date.getFullYear() === Number(today.slice(0, 4)) ? {} : { year: 'numeric' }),
  }).format(date);
}
