import { downsample } from '@/lib/chart';
import { labToCss, tokenToLab } from '@/lib/oklab';
import { heightScale } from '@/lib/ridge';
import { formatLongDate, TODAY_ISO } from '@/lib/format';
import { spokenName } from '@/lib/symbols';
import { leadSteps, pickDays, ratioOf, rightOf100, sideOf } from '@/lib/windows';
import { amountWords, gapOf, verdictOf } from '@/lib/wish';
import { dataLands, farLands, type FarSeries } from '@/components/scene/lands';
import { paint, readScenePalette } from '@/components/scene/renderer';
import { paintWeave } from '@/components/scene/weave';
import type { Comparison } from '@/types';

export const PICTURE = { width: 1080, height: 1350 };
/** Where the land stands, and the strip under it begins. */
const GROUND = 1110;
const EDGE = 72;
const PLOT = { today: 0.955, top: 0.47, floor: 0.16 };
const FAMILY = '"Google Sans", system-ui, sans-serif';

interface Word {
  text: string;
  /** Underlined in the colour of its own land. */
  side?: 'a' | 'b';
}

const canvasOf = (width: number, height: number) =>
  Object.assign(document.createElement('canvas'), { width, height });

/**
 * A comparison as a picture to send: the wish in its owner's words, the
 * answer, the land it is read from and the pattern of all its days. Drawn by
 * the same painters as the screen, in the theme that is on.
 */
export async function sharePicture(
  answer: Comparison,
  { bought, sold }: { bought: string; sold: string | null },
  far: FarSeries[]
): Promise<HTMLCanvasElement> {
  await Promise.all(
    [500, 600].map((weight) => document.fonts.load(`${weight} 60px "Google Sans"`, 'Keşke ₺ğ'))
  );
  const { width, height } = PICTURE;
  const canvas = canvasOf(width, height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('no canvas');
  const token = (name: string) =>
    labToCss(tokenToLab(getComputedStyle(document.documentElement).getPropertyValue(name)));
  const palette = readScenePalette();

  const points = downsample(answer.result.series, 320);
  const [a, b] = [points.map((point) => point.valueA), points.map((point) => point.valueB)];
  const heightOf = heightScale([a, b], PLOT);
  const scene = canvasOf(width, GROUND);
  paint(
    scene,
    {
      ridges: [...farLands(far, PLOT), ...dataLands(a, b, PLOT, heightOf)],
      today: PLOT.today,
      sun: [0.82, 0.63, 66],
      drift: [0, 0],
      scale: 1,
    },
    palette
  );
  context.fillStyle = token('--card');
  context.fillRect(0, 0, width, height);
  context.drawImage(scene, 0, 0);

  const ends = { a: answer.result.symbolA.endValue, b: answer.result.symbolB.endValue };
  for (const side of ['b', 'a'] as const) {
    const y = (1 - heightOf(side === 'a' ? a[a.length - 1] : b[b.length - 1])) * GROUND;
    for (const [radius, colour] of [
      [20, '--background'],
      [14, `--line-${side}`],
    ] as const) {
      context.fillStyle = token(colour);
      context.beginPath();
      context.arc(PLOT.today * width, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  const ink = token('--foreground');
  const type = (weight: number, size: number, spacing: number) => {
    context.font = `${weight} ${size}px ${FAMILY}`;
    if ('letterSpacing' in context) context.letterSpacing = `${size * spacing}px`;
  };

  // The sentence, set word by word so that two of them can carry their colour.
  const money = answer.amountType === 'MONEY';
  const asWords = (text: string): Word[] => text.split(' ').map((word) => ({ text: word }));
  const named = (symbol: string, side: 'a' | 'b'): Word => ({ text: spokenName(symbol), side });
  const words: Word[] = [
    ...asWords(
      `Keşke ${bought} ${amountWords(answer.amount, answer.amountType)}${money ? ' ile' : ''}`
    ),
    named(answer.symbolA, 'a'),
    { text: 'yerine' },
    named(answer.symbolB, 'b'),
    ...asWords(sold ? `alıp ${sold} satsaydım.` : 'alsaydım.'),
  ];
  const size = 58;
  type(600, size, -0.022);
  const space = context.measureText(' ').width;
  let [x, y] = [EDGE, 132];
  for (const { text, side } of words) {
    const wide = context.measureText(text).width;
    if (x + wide > width - EDGE) [x, y] = [EDGE, y + size * 1.45];
    context.fillStyle = ink;
    context.fillText(text, x, y);
    if (side) {
      context.fillStyle = token(`--line-${side}`);
      context.fillRect(x, y + size * 0.24, wide, 7);
    }
    x += wide + space;
  }

  const said = verdictOf(ends.a, ends.b, spokenName(answer.symbolA), { voice: 'me' });
  let big = 190;
  type(600, big, -0.045);
  const room = width - 2 * EDGE;
  const needs = context.measureText(said.figure).width;
  if (needs > room) type(600, (big *= room / needs), -0.045);
  y += 60 + big * 0.8;
  context.fillStyle = ink;
  context.fillText(said.figure, EDGE - big * 0.03, y);
  type(500, 50, -0.018);
  for (const line of [said.line, said.relief]) if (line) context.fillText(line, EDGE, (y += 74));

  // Counted on every day, as the page does; the land is drawn from fewer.
  const { series } = answer.result;
  const ratio = ratioOf(
    series.map((point) => point.valueA),
    series.map((point) => point.valueB)
  );
  const knots = pickDays(ratio.length, 26).map((day) => ratio[day]);
  const [tileWide, tileTall] = [264, 124];
  const weave = canvasOf(tileWide, tileTall);
  paintWeave(
    weave,
    {
      ratio: knots,
      leads: leadSteps(knots),
      woven: 1,
      picked: null,
      left: 0,
      right: tileWide,
      base: tileTall,
      top: 0,
      scale: 1,
    },
    palette
  );
  context.drawImage(weave, EDGE, GROUND + (height - GROUND - tileTall) / 2);
  type(600, 42, -0.02);
  context.fillStyle = ink;
  const middle = GROUND + (height - GROUND) / 2;
  const won = gapOf(ends.a, ends.b) < 0 ? 'a' : 'b';
  context.fillText(
    `${won === 'b' ? 'Keşkem' : 'Seçimim'} %${sideOf(rightOf100(ratio), won)} Haklı`,
    EDGE + tileWide + 48,
    middle - 4
  );
  type(500, 30, -0.008);
  context.fillStyle = token('--muted-foreground');
  context.fillText(
    `Keşke Alsaydım, ${formatLongDate(TODAY_ISO())}`,
    EDGE + tileWide + 48,
    middle + 44
  );
  return canvas;
}
