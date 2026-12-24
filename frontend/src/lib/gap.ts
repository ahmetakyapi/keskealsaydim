/**
 * The gap between two paths of the same money: the shape the app is about.
 * Pure geometry, so the crossings can be tested without a DOM.
 */

type Point = [number, number];

type Side = 'a' | 'b' | '';

const at = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/**
 * Closed shapes between two lines that share their x positions, split where
 * they cross: `b` where the second line is higher on screen, `a` where the
 * first is. Screen y grows downwards.
 */
export function gapPaths(a: Point[], b: Point[]): { a: string; b: string } {
  const out = { a: '', b: '' };
  const count = Math.min(a.length, b.length);
  if (count < 2) return out;

  let top: Point[] = [];
  let bottom: Point[] = [];
  let side = '' as Side;

  const close = () => {
    if (side && top.length > 1) {
      out[side] += `M${[...top, ...bottom.reverse()].map(at).join('L')}Z`;
    }
    top = [];
    bottom = [];
  };

  for (let index = 0; index < count; index += 1) {
    const gap = a[index][1] - b[index][1];
    const next: Side = gap > 0 ? 'b' : gap < 0 ? 'a' : side;

    if (side && next && next !== side) {
      const before = a[index - 1][1] - b[index - 1][1];
      const t = before / (before - gap);
      const cross: Point = [
        a[index - 1][0] + (a[index][0] - a[index - 1][0]) * t,
        a[index - 1][1] + (a[index][1] - a[index - 1][1]) * t,
      ];
      top.push(cross);
      close();
      top.push(cross);
    }
    side = next;
    top.push(b[index]);
    bottom.push(a[index]);
  }
  close();
  return out;
}
