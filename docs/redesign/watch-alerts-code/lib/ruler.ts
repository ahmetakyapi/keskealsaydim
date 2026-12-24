import { timeShare } from './level';

/** Named stops of the time ruler. `width` is the label's own at 13px. */
const STOPS = [
  { days: 0, label: 'Bugün', width: 38, rank: 0 },
  { days: 30, label: '1 Ay', width: 28, rank: 1 },
  { days: 182, label: '6 Ay', width: 28, rank: 2 },
  { days: 91, label: '3 Ay', width: 28, rank: 3 },
  { days: 365, label: '1 Yıl', width: 30, rank: 4 },
  { days: 730, label: '2 Yıl', width: 30, rank: 5 },
  { days: 7, label: '1 Hafta', width: 44, rank: 6 },
];

export interface RulerLabel {
  label: string;
  days: number;
  x: number;
  anchor: 'start' | 'middle' | 'end';
}

/** The stops that fit, the most useful first; the oldest one always stays. */
export function rulerLabels(
  lane: number,
  span: number,
  { gap = 10, openRight = false } = {}
): RulerLabel[] {
  const kept: Array<RulerLabel & { from: number; to: number }> = [];
  const stops = STOPS.filter((stop) => stop.days <= span).sort(
    (one, two) => Number(two.days === span) - Number(one.days === span) || one.rank - two.rank
  );
  for (const { days, label, width } of stops) {
    const x = timeShare(days, span) * lane;
    const anchor = days === span ? 'start' : days === 0 && !openRight ? 'end' : 'middle';
    const from = anchor === 'end' ? x - width : anchor === 'start' ? x : x - width / 2;
    const to = from + width;
    if (kept.every((other) => from >= other.to + gap || to <= other.from - gap))
      kept.push({ label, days, x, anchor, from, to });
  }
  return kept
    .sort((one, two) => one.x - two.x)
    .map(({ label, days, x, anchor }) => ({ label, days, x, anchor }));
}
