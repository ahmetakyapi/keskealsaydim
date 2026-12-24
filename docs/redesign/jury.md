# Jury: score, gap to site of the year, ten moves

24 December 2026. Review only, nothing under `/home/user` changed. No browser, no build; every motion below is unverified on a device.

**Seen:** all stills in `base/`, the hero stills in `out/`, and the newer work-in-progress stills `v4/landing-1440-{light,dark}.webp` and `v5s/d-light-gold.webp` (new gold, rock faces). Dark frames of lists were seen at reduced size. `base/settings-1440-dark.webp` shows the light theme, so dark Ayarlar was not judged.
**Source:** working tree at about 19:35. The scene files were being edited, so this names functions, not lines.
**Sketch:** `jury-1-alis-gunu.webp`, drawn from the page's real showcase series. It shows composition only (flat faces, no small arrows).

---

## 1. The score

| | Weight | Shipped (`base/`) | Tree now (`v4`, `v5s`) | After the ten moves (my estimate) |
|---|---|---|---|---|
| Design | 40 | 6.3 | 7.4 | 8.6 |
| Usability | 30 | 6.8 | 7.1 | 8.3 |
| Creativity | 20 | 7.2 | 7.6 | 9.0 |
| Content | 10 | 6.4 | 6.6 | 8.0 |
| **Total** | | **6.6** | **7.3** | **8.5** |

6.6 is an honourable mention at best: a clean product site with one original idea. 7.3 is a site people bookmark. A site of the year has one thing people describe to a friend in a sentence. Today that sentence is "stock charts drawn as mountains". It has to become **"you drag the day you bought, and the mountain of regret melts"**.

### What separates it from a site of the year

1. **Composition.** Text above, picture below, sun beside. Three zones that never touch. In `v4` the sun's lower edge is about 160 px above the land at today. The product's best picture is on its least visited screen: sign-in (`base/login-1440-light.webp`), because the ridge cuts the sun and a steep dark slope leads in.
2. **Scale contrast.** Everything is medium-large: sentence 86 px, then the answer at 21 px. The number people came for is the smallest thing in the sky.
3. **Pacing.** Eight landscapes with eight suns on one page (hero, race, four pairs, portfolio, closing), each at the same volume. The race's first third is about 1,400 px of empty sky (`landing-1440-light-01.webp`).
4. **Depth.** Far mountains are flat-topped plates with even stripes, near in value to each other and to the sky. They read as curtains.
5. **The picture.** The shipped one dissolves into white at its foot (that is the fog the owner rejected; the tree has fixed it). The new one has two flaws: your land is a dark slab about 165 px high with large random shards, and lit gold against shaded gold differs by only 1.46:1, so the light barely models the form.
6. **Typographic voice.** One size of semibold does everything. The sentence is wonderful, its answer has no voice.
7. **Surprise with meaning.** Hovering reads a day. Nice, expected. Nothing yet lets you *do* something to the past.
8. **Landing to app.** A 150 + 250 ms fade through blank ground (`fx/RouteFade.tsx`). The visitor's mountain dies and an unrelated one rises.

---

## 2. The one memorable moment: Alış Gününü Çekin

**Take hold of the day you bought and pull it towards today. The gold mountain sinks under your finger. Somewhere it turns over, and the page says "İyi ki".**

Every price app lets you read the day you *sell*. The word "keşke" is about the day you *buy*, and nobody lets you touch that day.

| Buying day (THYAO → ASELS, ₺10.000, real series, 48 points) | At today |
|---|---|
| 3 years ago | ₺67.829 daha fazlanız olurdu. |
| 29 Haziran 2024 | ₺49.981 daha fazlanız olurdu. |
| 5 Nisan 2025 | ₺20.233 daha fazlanız olurdu. |
| 12 Nisan 2026 | ₺1.306 daha azınız olurdu. İyi ki THYAO almışsınız. |

The dates are spread evenly over the 48 points, so they are approximate by a few days; the live chart uses its own dates.

EREĞLİ → TÜPRAŞ falls from ₺223.077 to ₺79.667 in the first sixth. GARANTİ → BİM *grows* from ₺276 to ₺6.127 and then flips. Each pair has its own story, and it is only divisions on data already loaded: no request, no endpoint.

It complements the mountain of all days on Karşılaştır: that one shows every day at once, this one lets you feel one of them.

### 2.1 What it looks like

- On the date strip the first date is a **handle**, not a label: pill 36 px high, `rounded-full border border-foreground/25 bg-background px-3.5 text-sm font-medium`, with `ChevronsLeftRight` 14 px after the date. Hit area 44 × 56 px (`before:absolute before:-inset-x-2 before:-inset-y-2.5`). Held: `bg-foreground text-background`, scale 1.04.
- The pill is centred under its day and clamped to the picture, like today's date label. "Bugün" stays at the right; other ticks hide while held. If the pill comes within 12 px of "Bugün", "Bugün" hides.
- First visit only: after the sun has reached today, the pill moves 14 px right and back once (520 ms, `EASE_BRAND`). Not repeated, never under reduced motion. No tooltip, no instruction text.

### 2.2 What happens

| Moment | Behaviour |
|---|---|
| Press | The sun travels from today to that day (90 ms constant, exists). Pill inverts. |
| Drag | From that day both ridges start at one point: the same money. Before it, both lie flat at the starting amount: money that stands still has no mountain. The figure, its line and the date word in the sentence follow each frame. |
| Vertical scale | **Fixed while dragging and after release on the landing.** The mountain must really get smaller; rescaling would lie. |
| Release | The day stays. The sun returns to its rest over today (340 ms constant, exists). |
| Karşılaştır | Release asks the page's normal question with the new start day; the answer morphs in as after any changed word. |
| Limits | The last draggable day leaves 20 trading days. Snap to first day within 10 px. |
| Reset | Choosing "3 yıl önce" in the sentence, or Home. |
| Reading a day | Hover still reads a selling day, but only from the buying day on. |

Sentence while a day is set: "Keşke **5 Nisan 2025** günü THYAO yerine ASELS alsaydım." The slot shows the date and "günü" follows as plain text. Sign-up and detail links carry `from=2025-04-05`.

### 2.3 Build

```ts
// lib/rebase.ts, pure, with tests
/** The same money put in on day `from` instead of day 0. Values are TRY at constant quantity. */
export function rebase(values: number[], from: number, amount: number): number[] {
  const base = values[from];
  if (!(base > 0)) return values;
  return values.map((value, i) => (i < from ? amount : (amount * value) / base));
}
export const gapAt = (a: number[], b: number[], from: number, amount: number): number => {
  const last = a.length - 1;
  return Math.round((amount * b[last]) / b[from]) - Math.round((amount * a[last]) / a[from]);
};
```

- Tests: `from = 0` returns the input; first moved value equals `amount`; the gap changes sign on a crafted pair; zero or missing base returns the input.
- `amount` means the money put in. For a comparison asked by quantity use the first value of each side separately and do not show the handle: "the same money" is not true there.
- `RidgeChart` gets `onBuyDay?: (day: number, done: boolean) => void`. With it, the start tick renders as `<BuyDayHandle>` (new, `components/scene/BuyDayHandle.tsx`).
- Per frame go through `SceneControl.show(lands, today, sun)`. Reuse two `Ridge` buffers. Keep the resting `heightOf`; clamp heights to the plot's top. Do not set React state per frame except the day index, and only when it changes. Figure through its ref (`SceneFigure.show`), date through a ref.
- **Folds must not flicker.** Choose folds and long ribs once from the resting ridge and reuse their column indices while held. Otherwise faces pop as the land sinks.
- Pointer capture on the pill, `touch-action: none` on the pill only; the picture keeps `pan-y`.
- `role="slider"`, `aria-label="Alış günü"`, `aria-valuetext="5 Nisan 2025, bugün ₺20.233 daha fazla"`. Arrows one week, Shift + arrows one month, Home/End to the limits. One `role="status"` sentence on release, not during.
- Reduced motion: works the same, no sun travel, no hint.

### 2.4 States

Loading: pill absent, plain date. Error: absent. Masked amounts: land and date move, figure stays hidden. Fewer than 40 points: plain date. Tie (within 1%): "fark etmezmiş," as `verdictOf` already says. Same-day listing shorter than asked: the pill starts at the first common day.

---

## 3. The ten moves, by gain per effort

| # | Move | Gain | Effort |
|---|---|---|---|
| 1 | The sun sets behind the land | high | S |
| 2 | The difference stands on the cliff, at its true height | high | S |
| 3 | Your land gets thinner and quieter | high | S |
| 4 | Alış Gününü Çekin (§2) | very high | M |
| 5 | Far mountains become mountains | high | M |
| 6 | Light models the gold | medium | S |
| 7 | Four scenes, not eight | high | M |
| 8 | The mountain comes with you into the app | high | M |
| 9 | Sunset when the theme changes | medium | S |
| 10 | Stillness everywhere else | medium | S |

### 1. The sun sets behind the land

One physical rule for every scene with data. The sun is painted **after** the far mountains and **before** the two data ridges, and it sits low enough to be cut by the crest.

```ts
/** Highest data crest within one radius of the sun, as canvas y. */
const crest = Math.min(...columnsWithin(sunX - r, sunX + r).map((i) => Math.min(yB(i), yA(i))));
const sunY = crest - r * 0.45;          // bottom ~ quarter to half hidden
restX = today * width - 1.4 * r;        // whole disc stands over land, never half over the cut
```

- Smooth `crest` with the existing 90/340 ms follow, so it glides over spikes.
- `sunRadius` in the hero 54 → 60 px at 1440, 34 px at 390.
- Token `--sun` light: `45 100% 79%` → `41 100% 66%`. Today it is 1.03 to 1.14:1 against the sky; the new one reaches 1.41:1. Remove both halo rings when the scene has data: over the mountains they would tint them, and in dark they look like a target.
- Scenes without data (404, sign-in if it stays so) keep the sun behind the far ridge as now.
- Text rule holds: if `sunY - r` would come within 24 px of the text, lower the sun, never the text.

*`landing.md` lets the sun hover 36 px above the land. I recommend this instead: contact is what makes it a place. Try both in one still; it is one constant.*

### 2. The difference stands on the cliff

At today's edge the gold cliff is exactly the money missed. Measure it there.

- From 1280 px on landing: remove the two end cards. Right of the cut (`today` .80, so 288 px at 1440): a 1.5 px `foreground` rule from crest to crest, 30 px from the cut, with 12 px end ticks. Beside it, 18 px further, the figure `text-[3.125rem] font-bold leading-none tabular-nums`, under it 17 px medium "daha fazlanız olurdu." and, on a win, "İyi ki THYAO almışsınız."
- Names stay as plain 13 px text on the sky side of each dot: "ASELS ₺83.023" above its tick, "THYAO ₺15.398" below. No white cards on the picture.
- The answer is then **not** repeated under the sentence at this width. Under it stands only "₺10.000 ile bugün" with its slot, and the button.
- Rule shorter than 96 px: drop it, put the figure 28 px above the higher crest.
- Seven digits or more: `clamp` to 40 px; above 260 px width fall back to the line under the sentence.
- Below 1280 px: the room is 117 px on a phone, so the answer stays under the sentence as `landing.md` §6 specifies (34 px figure).
- Karşılaştır keeps its big figure at the top; there only draw the bare rule without a number.
- Figure counts with the sun's first walk; the rule grows from the bottom crest in the last 500 ms.

### 3. Your land gets thinner and quieter

- Hero `floor` .20 → **.12**, `top` .56 → **.54**. The freed height goes to the gold. At 1440 × 900 the dark band falls from about 165 to about 100 px.
- Rib strength follows relief: `rib *= clamp((max − min) × height / 120px, .15, 1)`. A nearly flat ridge gets at most a hint of folds. Today it has the biggest shards in the picture on the flattest land.
- Lit to shaded lightness step of land A at most 7 points when flat (today 31.5% against 18.1%).
- In dark, land A is brighter than everything behind it and reads as concrete. Bring `--land-a-lit` to `220 18% 46%`, foot `222 18% 30%`; the white line keeps it readable.

### 5. Far mountains become mountains

Exactly **three** far ranges, plus the two data ridges: five layers. Values must step, or there is no depth.

| Layer | Crest height (of scene) | Relief | Lightness, light | Lightness, dark |
|---|---|---|---|---|
| Farthest | .40 to .50 | .10 | 91 | 24 |
| Middle | .30 to .42 | .12 | 85 | 19 |
| Near | .20 to .30 | .10 | 78 | 14 |
| Gold | data | data | 66 / 54 | 64 / 47 |
| Yours | data | data | 31 / 24 | 46 / 30 |

- Neutral hue 232, saturation at most 28%. No green, no brown.
- **Silhouette:** keep the real series, but widen its peaks: `h' = base + relief × smooth(n)^1.35`, with `n` normalised after removing the straight trend from first to last point. The trend is what makes every range a ramp or a plate. (These ranges are scenery without a scale; the data ridges are never touched.)
- **Horizon:** highest neutral crest at 50% of the scene, and at least 40 px below the button. In `v4` it passes about 30 px under it.
- **Folds:** at most four long folds per range, starting at a real peak and spreading outwards from it 12 to 28° off vertical. Never parallel, never full height on every range: end them at 55 to 80% of the way down with a point.
- They stop at today like everything else. The empty right side is the meaning. Do not fill it.

### 6. Light models the gold

- `--land-b-shade` light `34 97% 53.9%` → `31 96% 49%`. Aim for at least 1.8:1 between the two faces near the crest (today 1.46:1) and let them converge to 1.15:1 at the foot. No brown: hue stays 30 to 45, saturation at least 90%.
- One 1 px rim of `--land-b-lit` mixed 40% with white on faces towards the sun, only within three sun radii. It shows where the light comes from and moves with it.
- The cut at today takes the darkest gold; it is the one plane always turned away.
- Line joins `round`, and simplify the crest to at most one point per 2 CSS px on phones: in `out/tel-ana.webp` 320 points across 270 px turn into a scribble.
- Last check on the picture: no two edges closer than 6 px apart at 390; delete the smaller fold.

### 7. Four scenes, not eight

Hero, race, one portfolio scene, closing. The gallery becomes a list on neutral ground with one common money scale, directly under the hero, as in `landing.md` §7. Rhythm: loud, quiet, loud, quiet, medium, loud. The race starts with its edge at 80% and pulls back, so no frame is ever empty. I support that plan as written.

In the app: one scene per page, only on Panel and Karşılaştır. Lists carry their own instrument, never a sky.

### 8. The mountain comes with you

New module `components/scene/memory.ts`:

```ts
export interface SceneMemory { lands: SceneLand[]; sun: Place; today: number; at: number }
let last: SceneMemory | null = null;
export const leaveScene = (memory: SceneMemory) => { last = memory; };
export const takeScene = () => (last && performance.now() - last.at < 1200 ? last : null);
```

- `RidgeScene` writes on unmount and reads on mount. When there is a memory, `now` starts from those heights (keys `a`, `b`, `far-n`) and the sun from its place, and the normal 1.1 s morph runs. No sweep, no rise.
- `useWishLands` must use the same `far-n` keys; today it uses the symbol.
- `RouteFade`: between two pages that both hold a scene, exit 0 ms, enter opacity 120 ms on everything **but** the scene.
- Full-bleed to framed: the new scene's box starts with the old rectangle via `clip-path: inset()` and closes to its own in 480 ms, `cubic-bezier(.65,0,.35,1)`. Ends on `clip-path: none`. Skip below 768 px.
- Result: press Hesap Oluştur and *your* mountain narrows into the sign-up panel; sign in and it turns into your portfolio.
- Fallback (reduced motion, older than 1.2 s, no memory): as today.

### 9. Sunset when the theme changes

To dark: the sun sinks one diameter behind the land (260 ms, ease-in), all scene tokens blend in OKLab (420 ms, starts at 120 ms), the moon rises at the same day (520 ms, ease-out). Back the other way the same. `renderer` gets `palette` mixed by `t`; keep both palettes until `t = 1`. On pages without a scene the existing circle runs, shortened to 420 ms. While a scene is on screen run the scene version *instead of* the circle, never both. Reduced motion: instant.

### 10. Stillness everywhere else

In the stills navigation items are still half faded while the page is ready (`dashboard-1440-light`, `market-1440-light`), and sparklines are 20 px stubs mid-wipe (`market-1440-light`). A visitor who looks early sees a broken page.

- Remove entrance on side navigation, table rows, sparklines and titles (`page-stagger`, `SplitText`, sparkline wipe). Remove rolling links, magnetic buttons, hover scaling, pointer glow, scroll progress.
- Kept: land, sun, figures that count because the land moved, press feedback 100 ms.
- The intro curtain draws invented curves and hides the real picture for about 2 s. I would remove it; `CLAUDE.md` describes it, so **the owner decides**.

---

## 4. Typographic voice

Three sizes on a scene, nothing between them.

| Role | 390 | 768 | 1440 | Weight |
|---|---|---|---|---|
| The sentence | 38 | 46 | 86 | 600, −0.04em, 1.12 |
| The number | 34 | 34 | 50 to 60 | **700**, −0.03em, tabular |
| Everything else | 17 | 17 | 17 to 21 | 400 / 500 |

- 700 is used for the one answer per screen and nowhere else. Today 600 is used for both, so nothing speaks louder.
- Break the sentence by sense: "Keşke 3 yıl önce" / "THYAO yerine ASELS alsaydım." Today "yerine" starts a line alone.
- Whole lira in any figure of 30 px or more.

## 5. How the two shares read at a glance

In half a second, without a legend: **dark ground is what you have, gold above it is what you missed.** Rules that protect this:

1. Yours always stands in front.
2. Gold appears nowhere else on a scene, except the underline of the wished word and the sun.
3. When yours is ahead gold vanishes and only its thin line remains on your land. That is right: no gold, no keşke.
4. Lines 2.25 px at 1440, 2 px at 390. The gold line is 2.8:1 on the sky, so names and dots, never colour alone, identify a share.
5. No white cards on land.

---

## 6. Per width and state

| | 390 | 768 | 1440 |
|---|---|---|---|
| Scene plot | `today .70, top .40, floor .12` | `.80, .46, .12` | `.80, .54, .12` |
| Sun radius | 34 | 46 | 60 |
| Far ranges | 2 | 3 | 3 |
| Answer | under the sentence | under the sentence | on the cliff (≥1280) |
| Handle | in thumb reach, 44 × 56 | same | same |

Loading: sky, sentence, far ranges, no sun until there is a road (exists). Error: sentence usable, compact `ErrorState`, no land. Yours ahead: no gold band, rule measures your lead, "daha azınız olurdu. İyi ki THYAO almışsınız." Tie: no rule. Falling pair: both sink below the starting height; the flat start line keeps that readable. Masked: no figure, no rule.

## 7. Files

| File | Change |
|---|---|
| `lib/rebase.ts` + test | new |
| `components/scene/BuyDayHandle.tsx`, `memory.ts` | new |
| `components/scene/renderer.ts` | paint order, sun rule, palette mix, rim |
| `components/scene/land.ts` | relief-bound ribs, fixed fold choice while held, fanned far folds |
| `lib/ridge.ts` | detrended `farRidge` + test |
| `components/scene/lands.ts`, `useFarSeries.ts` | three ranges, shared keys |
| `components/scene/RidgeScene.tsx`, `RidgeChart.tsx` | memory, handle, cliff measure, `bare` ends |
| `components/landing/WishHero.tsx`, `pages/ComparePage.tsx` | `from` day in question and links |
| `components/fx/RouteFade.tsx`, `stores/themeStore.ts` | moves 8, 9 |
| `index.css` | `--sun`, `--land-b-shade`, `--land-a-*` dark, far tokens |

Deleted: end cards on the landing from 1280 px, halo rings on data scenes, entrances listed in move 10, four pair scenes.

## 8. Order and acceptance

1, 3, 6, 2 first: one evening of stills and the picture is at another level. Then 4. Then 5, 7, 8, 9, 10. If time ends early, stop after 4: those five carry most of the gain.

Done when:

- A person who has never seen the page can say what the gold is after one second.
- The sun is cut by land in every still with data, and never touches text at 390, 768, 1440, in both themes.
- Dragging the buying day on a mid-range phone stays under 16 ms per frame at the reduced pixel budget, and no face pops.
- The gap in the figure equals the difference of the two printed end values, on every day.
- No label, pill or rule overlaps for: ₺276, ₺223.077, a win, a tie, 1 year and 5 years.
- A screenshot taken 300 ms after any page is ready shows a finished page.

## 9. Where this differs from the other specs

- `landing.md`: sun position (move 1), place of the answer from 1280 px (move 2). It names the race as the page's unforgettable thing; I put the handle first because it is in the first screen, works with your own pair and needs no scroll. Keep the race.
- `compare.md`: nothing contradicts. The handle is one more way to change the start day; the mountain of all days stays.
- `account.md`: also plants a mark on a day. Keep its flag for visits and the pill for purchases, so the two are not confused.

## 10. Risks

- **Gold as wish and gold as sun.** They support each other as long as the disc is paler or behind an orange crest line. Check at 390 first.
- **Hidden affordance.** The pill may be read as a label. The one-time nudge and the chevrons are the remedy; if tests fail, add 13 px "Çekin" inside it, not a tooltip.
- **Tone.** The figure answers for the past. Never write a future tense near it.
