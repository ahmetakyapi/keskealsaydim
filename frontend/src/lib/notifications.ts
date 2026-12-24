/** Feed split the way people look for things: today, yesterday, before that. */
export function groupByDay<T extends { createdAt: string }>(
  items: T[],
  now: Date
): Array<{ label: string; items: T[] }> {
  // Local midnights: "yesterday" follows the reader's calendar, not UTC's.
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();

  const groups = [
    { label: 'Bugün', items: [] as T[] },
    { label: 'Dün', items: [] as T[] },
    { label: 'Daha Önce', items: [] as T[] },
  ];
  for (const item of items) {
    const at = new Date(item.createdAt).getTime();
    groups[at >= today ? 0 : at >= yesterday ? 1 : 2].items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}
