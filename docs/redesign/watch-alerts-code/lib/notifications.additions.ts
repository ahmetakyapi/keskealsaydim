// Takes the place of groupByDay in lib/notifications.ts; nothing else uses that one.
/**
 * The diary's headings: what is new, today, yesterday, this week, then months.
 * Local calendar throughout: "yesterday" follows the reader's clock, not UTC's.
 */
export function groupRings<T extends { id: string; createdAt: string }>(
  items: T[],
  now: Date,
  fresh: ReadonlySet<string>
): Array<{ label: string; items: T[] }> {
  const midnight = (back: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - back).getTime();
  // Weeks begin on Monday.
  const monday = midnight((now.getDay() + 6) % 7);
  const labelOf = (item: T): string => {
    if (fresh.has(item.id)) return 'Yeni';
    const date = new Date(item.createdAt);
    const at = date.getTime();
    if (at >= midnight(0)) return 'Bugün';
    if (at >= midnight(1)) return 'Dün';
    if (at >= monday) return 'Bu Hafta';
    const sameYear = date.getFullYear() === now.getFullYear();
    return new Intl.DateTimeFormat('tr-TR', {
      month: 'long',
      ...(sameYear ? {} : { year: 'numeric' }),
    }).format(date);
  };
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const label = labelOf(item);
    groups.set(label, [...(groups.get(label) ?? []), item]);
  }
  const fresh_ = groups.get('Yeni');
  groups.delete('Yeni');
  return [...(fresh_ ? [['Yeni', fresh_] as const] : []), ...groups].map(([label, list]) => ({
    label,
    items: [...list],
  }));
}
