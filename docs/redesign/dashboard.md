# Panel (`/dashboard`): build spec

The first screen after sign-in. Opened every morning, on a phone, for ten seconds.

**In one line:** the page stops greeting and starts answering. It says the product's own word pair about the user's own money, **"İyi ki altın almamışım."** or **"Keşke altın alsaydım."**, and the land under it is the proof.

State of the code read at 19:35 on 24 December 2026. This version follows `LEAD.md` and `shell.md` (frame, rows, buttons, hidden amounts) and builds on `lib/wish.ts` and the newest `RidgeChart`. Files being edited by others are cited by name, not by line.

**Layout pictures** beside this file. Drawn offline with the real history, the real typeface and a port of the current painter. Positions and copy are exact; the folds are close; the per-share daily amounts are examples.

| File | Shows |
|---|---|
| `dashboard-1-1440-sayfa.webp`, `-2-1440-koyu` | whole page 1440 light, first screen dark |
| `-3-gun-okuma` | reading 2 Mart 2026 at 1440 |
| `-4-telefon-sayfa` | whole page 390, light and dark |
| `-5-telefonlar` | first screens: 390×664 light and dark, 390×844, 360×640 |
| `-6-durumlar-1` | reading a day, a purchase day, "Dolar" picked, a losing portfolio |
| `-7-durumlar-2` | 320 px with ₺12 million, range "3 Ay", hidden amounts |
| `-8-liste-durumlari` | forty holdings after the close, a missing price, one holding, hidden amounts |
| `-9-768-1024`, `-10-1366`, `-12-1920` | the other widths |
| `-11-yeni-hesap` | a new account |

Colours are named by token only. Paths are under `./frontend/src` unless they start with `api/`, `pkg/` or `db/`.

---

## 1. Today's screen

**Scores (10 = I would sign it):** visual 5.5, hierarchy 5, originality 6, usability 5, detail 4.5. A good number on a good sky, on top of a tidy dashboard that could belong to any broker.

**Where the eye lands:** the value, correct. Then the sun, then a dark block, then a white strip with two grey boxes. The one question this product exists for is a 16 px sentence about the dollar, and the control that changes it is under the tab bar on a phone.

### What is wrong, worst first

| # | Severity | What | Where |
|---|---|---|---|
| 1 | high | **The land draws deposits, not decisions.** It plots portfolio value, so the tallest edges are the days money was added. Yours stands in front, so the page is one dark slab and the wish a thin line. The new colours have nothing to colour here. | `PortfolioHero.tsx`, `a` and `b` memos |
| 2 | high | **The mountains behind are not honest.** They are the two other real alternatives, on a log scale, every second one mirrored, running on past "Bugün" into a future that does not exist, unnamed. | `far` in `PortfolioHero.tsx`, `farLands` in `scene/lands.ts` |
| 3 | high | **The question is always about the dollar.** `picked` starts at `'USDTRY=X'`. Gold was the strongest rival for most of two years on this account and never appears unless someone finds the grey boxes, which on 390 start below the first screen. | `PortfolioHero.tsx`, `picked` and the control strip |
| 4 | high | **The greeting costs a fifth of the phone.** The value starts 148 px into a 716 px view (21 %). It answers nothing. | `DashboardPage.tsx:82-97` |
| 5 | high | **"+₺2.496 bugün" is never explained.** The API sends `dailyChange` per holding; the page ignores it. It lists shares by size with their *all-time* percent beside a list whose identical badge means *today*. | `DashboardPage.tsx:166` against `:207`; `types/index.ts` |
| 6 | high | **"Yatırım Ekle" does not open the form.** It links to `/portfolio?add=`; the page tests `Boolean(searchParams.get('add'))`, and `''` is false. | `DashboardPage.tsx:91,119`, `PortfolioPage.tsx:100,430` |
| 7 | high | **A failed request reads as an empty account.** "Pozisyonlarım" checks only `isLoading`; on an error it says "Henüz pozisyon yok" to someone who has five. | `DashboardPage.tsx:134-147` |
| 8 | medium | **The market strip is about the market, not the user.** Six quotes with no relation to the number above; all are on Piyasa. | `DashboardPage.tsx:38,126-131,219-269` |
| 9 | medium | **Boxes in boxes.** Two grey switches in a white strip in the hero card, then two equal cards. At 768 half the strip is empty. | `PortfolioHero.tsx`, strip |
| 10 | medium | **"Bugün" is wrong most mornings.** Before 10.00, at weekends and on holidays it is the last session's figure. | `PortfolioHero.tsx`, first change |
| 11 | medium | **Hidden amounts are only blurred**, still in the page and read aloud. | `PortfolioHero.tsx`, `blur` |
| 12 | medium | **Arrival is out of step.** The loader has another height, then the scene comes in with a blur and a slide. | `DashboardPage.tsx:100`, `Motion.tsx` |
| 13 | medium | **Two cost bases for one fact.** "Toplam" +₺76.900, the history about +₺89.500. See 12. | `api/portfolio/index.go:192` against `:318` |
| 14 | low | The value is printed twice in the first screen; a hard white edge cuts the sky under the bar; kuruş at 84 px. | `base/dashboard-1440-light.webp` |

### The three questions in the brief

- **What does it answer first?** How much. Keep that. Second should be *was I right?*, third *what did today do, and which share did it?* Today neither is on the first screen.
- **Is the greeting earning its place?** No. Delete it and its row.
- **Are the market line and two lists the best use of the space?** No. The market line shrinks to three figures that are the yardstick for *your* day. The first list explains the number above it. The second stays, quieter.

---

## 2. The idea: "Keşke / İyi Ki"

The product's name is a sentence people say about money they did not make. The dashboard is the only place that knows whether it is true for *this* person. So it says it every morning, in their own voice, and draws the proof:

1. **The land is gain, not value.** For four paths (the portfolio, and the same lira spent on the same days on gold, dollars and BIST 100): value minus the money put in. A deposit moves nothing.
2. **Yours stands in front, the wish behind it.** Visible gold is exactly the days, and exactly the amount, by which the other did better. More gold, more keşke. No legend needed.
3. **A dashed level, "Koyduğunuz para".** Above it you made money, below it you lost.
4. **The land ends at a ladder.** At today's edge four rungs at their true heights: Portföyünüz, Altın, Dolar, BIST 100. They are legend, end labels, ranking and switch in one. Touch "Dolar": the gold moves to the dollar's land and the sentence changes.
5. **Point at a day and the page says what you would have said that evening.** 2 Mart 2026: "Keşke altın alsaydım. O gün ₺76.500 daha fazlanız olurdu." The sentence flips where the ridges cross.

**Why only ours.** It needs the user's own purchases replayed into the alternatives (`pkg/replay`), the landscape, and the word pair in the product's name. On the real test history the verdict against gold changed 25 times.

**It measures.** One linear scale, zero included, four real series. The four cost the same money, so the distance between two dots is the lira between them.

---

## 3. What the page contains

1. **Hero**, edge to edge, no card: value, today, total, the sentence, the land, the ladder, the dates.
2. **Bugün Ne Değişti**: the shares that made today's figure, biggest first, adding up to it.
3. **İzlediklerim**: three rows, five from 1280.
4. One filled button, **Yatırım Ekle**: in the hero from 1024, after the first list below that.

Nothing else: no page header, greeting, market strip or cards.

---

## 4. Layout

### 4.1 Frame

```tsx
<Page flush>
  <h1 tabIndex={-1} className="sr-only">Panel</h1>
  <PortfolioHero data-bleed="all" />
  <div className="grid gap-y-10 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:gap-x-12 xl:[grid-template-rows:auto_1fr]">
    <DayChanges /> <WatchedToday />
  </div>
</Page>
```

`Page`, `--chrome-h`, `--tab-h`, `--gutter` come from `shell.md` 3. The space between hero and lists is `Page`'s own row gap (24, 32 from 1280). The `sr-only` h1 must be `absolute` so it takes no grid row.

**The sky runs behind the bar** below 768 and from 1280. Tried both ways: with a white bar the sky is cut by a hard edge 56 px from the top; without it the page opens as one picture.

- Hero: `max-md:-mt-[var(--chrome-h)] xl:-mt-[var(--chrome-h)]`; the words get the same amount as extra top padding.
- `Bar` on this page: no ground and no hairline at rest, both in 160 ms after 8 px of scroll. It is the rule `shell.md` 3.9 already gives the landing's bar; use the same prop. Search field and initials take `bg-background` while the bar is clear.
- From 1280 only the part over the page is clear; the 224 px over the navigation keep `bg-background`, and the navigation's right line runs up to the top.
- 768–1279: the bar stays solid. The name crosses the rail's edge there and would stand half on sky.
- *Fallback if the bar cannot do it yet:* solid bar, no negative margin. Everything below still holds.

### 4.2 The picture's height

Words, then 28 px of sky, then the land, then 44 px of dates. That is what `RidgeChart exact={{ land, edge }}` builds by itself (`CLEAR`, `DATES`): the picture grows with its words. **This replaces the `100svh` clamp quoted in `shell.md` 3.5.**

```ts
/** Leaves the next section's title and first row (144 px) on the first screen. */
export const landFor = (left: number) => Math.round(Math.min(380, Math.max(188, left - 216)));
// left = window.innerHeight − bottom edge of the words − height of the tab bar
```

Measure in a layout effect on mount and when `innerWidth` changes, **never on height alone**: a phone's address bar must not resize the land. `edge` = text inset + ladder column.

`PLOT` counts in lands: below 1024 `{ today: 1, top: 0.85, floor: 0.1 }` (the sun needs the sky between words and peaks), from 1024 `{ today: 1, top: 1, floor: 0.1 }`.

### 4.3 Numbers per width

All y from the bottom of the bar. `inset` = `--gutter`, or `(W − 1280) / 2` when that is larger.

| Window | W | inset | ladder | land width | words end | land | hero | sun x, y, r |
|---|---|---|---|---|---|---|---|---|
| 320×568 | 320 | 16 | 142 | 162 | 208 | 188 | 468 | 162, 233, 20 |
| 360×640 | 360 | 16 | 142 | 202 | 210 | 188 | 470 | 202, 238, 22 |
| **390×664** | 390 | 16 | 142 | 232 | 212 | 188 | 472 | 232, 243, 24 |
| 390×844 | 390 | 16 | 142 | 232 | 233 | 283 | 588 | 232, 281, 24 |
| 430×932 | 430 | 16 | 142 | 272 | 233 | 371 | 676 | 272, 304, 27 |
| **768×1024** | 680 | 24 | 168 | 488 | 244 | 380 | 696 | 488, 333, 42 |
| 1024×768 | 936 | 24 | 188 | 724 | 241 | 247 | 560 | 724, 242, 42 |
| 1366×657 | 1142 | 32 | 188 | 922 | 264 | 188 | 524 | 922, 216, 44 |
| **1440×900** | 1216 | 32 | 188 | 996 | 264 | 356 | 692 | 996, 291, 54 |
| 1920×1080 | 1696 | 208 | 188 | 1300 | 264 | 380 | 716 | 1300, 302, 54 |

### 4.4 The words

`children` of the chart, `pointer-events-none relative z-10`, `pt-5 lg:pt-7` (plus the bar where the sky runs behind it), `px` = inset. Baselines for checking:

| Line | <640 | 640–1023 | 1024–1279 | ≥1280 | Classes |
|---|---|---|---|---|---|
| Label | 15, y 36 | 15, y 36 | 16, y 45 | 18, y 47 | `text-sm lg:text-base xl:text-lg text-foreground/80` |
| **Value** | **52**, y 87 | **60**, y 94 | **72**, y 113 | **84**, y 125 | `display leading-none text-[3.25rem] sm:text-[3.75rem] lg:text-[4.5rem] xl:text-[5.25rem] -ml-[0.03em]` |
| Bugün / Toplam | 15, y 119, 139 | 15, y 127, 147 | 16, one line, y 152 | 18, one line, y 169 | below |
| **Sentence** | 22–26, y 180 | 28, y 190 | 32, y 204 | 34, y 223 | `display-sm tracking-[-0.02em] text-[clamp(1.375rem,6.7vw,1.625rem)] md:text-[1.75rem] lg:text-[2rem] xl:text-[2.125rem]` |
| Detail | 15, y 206 | 15, y 217 | 16, y 234 | 18, y 257 | as the label; the amount `font-semibold text-foreground` |
| Streak | 15, y 227 | 15, y 238 | after the detail | same | `text-muted-foreground` |

- **Streak below 1024** is a line of its own and only shown when the room between the bars is at least 640 px at mount. Decide it in the same effect as `landFor`, not with a height media query: that would add and remove a line while the address bar moves.
- **Value length:** up to 10 characters (`₺9.999.999`) the size above; 11–12 one step smaller, 13 or more two, on 36 / 44 / 52 / 60 / 72 / 84. `₺12.348.835` on 320 px is 248 of 288 px.
- **Whole lira** here (`formatWholeLira`). The exact figure lives on Portföyüm.
- **Bugün / Toplam**: `grid grid-cols-[auto_auto_1fr] gap-x-2 leading-5 lg:flex lg:gap-x-6`, each pair `<div className="contents lg:flex lg:items-baseline lg:gap-x-2">`, so both amounts start on the same x. Amount 600, percent 500.
- Contrast on the light sky at its worst: muted 4.6, ink at 80 % 7.7, green 4.4 and red 4.5 only at the very top. The rows sit lower, where both pass 4.5. Do not move green or red text up.

### 4.5 Top right

One row, centred on the label, same inset:

- **Below 1024:** a word, not a box. `Tümü ⌄`, 15 / 500, 44 px high, Radix dropdown with a check.
- **From 1024:** `Segmented look="bare"` (`shell.md` 6.4), 28 px, then `Button` default with `Plus`, "Yatırım Ekle".

**Ranges:** `3 Ay`, `1 Yıl`, `Tümü`, only those shorter than the history (`rangesFor`); under about 100 days no control at all. 1 Ay and 6 Ay go: with zero on the scale a month is a flat slab.

**Opens on `Tümü`, always**, keeps the choice for the session. Do not wire it to `settings.defaultChartPeriod`: it is `'1M'` for everyone who never opened settings (`db/migration/V5…:45`, `api/users/me.go:134`).

**The ground never moves.** Zero stays "the money you put in" in every range.

### 4.6 Below the scene

Two columns only from 1280 (3 : 2, 663 / 441 px at 1440). No card, border or background. Each section `xl:grid xl:row-span-2 xl:[grid-template-rows:subgrid]`, so both lists start level. Head: `h2` 21 / 600, link right in 13 px muted with a 44 px target (`.hit`). Rows 64 px on phones, 56 from 768.

---

## 5. Components

### 5.1 `PortfolioHero` (rewritten, on `RidgeChart`)

```tsx
<RidgeChart
  dates={dates} a={gains.you} b={gains[picked]} nameA="Portföyünüz" nameB={assetName(picked)}
  bare plot={PLOT} exact={{ land, edge }} within={[[0], ...others.map(({ values }) => values)]}
  others={others} idB={picked} dated onRead={setDay} say={sayDay}
  overlay={(view) => <LandMarks … /> + <PathLadder … />}
>
  {words and top right}
</RidgeChart>
```

`others`, `idB`, `dated`, `say` are the small additions in 11. Every array passed in must be memoised (`within`, `others`, gains), or each render starts a morph.

**Lands**, far to near, all ending today: the two not picked, neutral, the one with the higher mean first (`near` .1 and .45); the picked one gold; yours in front. **At rest no names and no thin lines on the land.**

**Level line** in the overlay, at gain 0, over the land's width: two SVG strokes with `vector-effect: non-scaling-stroke`, first `--seam` 3.25 px at 40 %, dash `6 2`, offset 1, then `--on-land` 1.25 px, dash `4 4`. On it a 22 px pill `bg-background text-muted-foreground text-xs px-[9px] rounded-full`: **Koyduğunuz para**, centred at `min(63 % of the land, land − 16 px − half its width)`. No amount in it (see 12). It fades in 200 ms while a day is read.

**New token** `--on-land`, "what is ruled on the land": light `220 14% 98.5%`, dark `220 8% 94%`. Today's rule uses `bg-background`, 1.7 : 1 on dark land; this is at least 4.7.

**Dots** on the cut: yours and picked are the chart's own. The others 10 px (12 from 1024), hollow, `border-2 border-muted-foreground bg-background`, `--background` ring.

### 5.2 `PathLadder` (new, `components/portfolio/PathLadder.tsx`)

```ts
interface PathLadderProps {
  /** Highest first today; the order does not change while a day is read. */
  rungs: Array<{ symbol: string; value: number; y: number }>;
  /** Height of your own dot, in pixels from the top. */
  you: number;
  picked: string;
  onPick: (symbol: string) => void;
  left: number;                 // px, the land's edge
  bounds: [number, number];
}
```

- `role="group" aria-label="Neyle karşılaştırılsın"`, `pointer-events-auto`. Your rung is text; the others `<button aria-pressed>`.
- Your rung: "Portföyünüz", 15 / 600 (18 from 1024). No value: the headline is its value.
- The others: name 13 (15), value `formatWholeLira` 18 / 600 (21); 16 px at 11–12 characters, `formatCompactCurrency` from 13. Picked name 500 at full strength, the others 400 at 80 %. No percentages.
- Text starts 30 px right of the edge (38 from 1024). A leader, 1.25 px `--foreground` at 30 %, runs from edge + 15 to edge + 24 (30), so a pushed label still points at its dot.
- Heights for stacking and touch: yours 30 (32), others 50 (56). `stackRungs` (appendix) keeps order and removes overlaps between `words' end + 4` (from 1024: 76 px under the bar, below the button) and the scene's bottom − 6.
- Focus: `focus-visible:ring-2 ring-ring rounded-lg`, 8 px wider than the text.

**Default pick:** the alternative worth most today. A manual pick holds for the session.

### 5.3 The sentence

Added to `lib/wish.ts`, beside `verdictOf`, with its 1 % limit and its rounding (`gapOf`). `spokenName` writes gold and dollar in lower case and keeps "BIST 100".

| State | Sentence (what you would say) | Detail (what the app answers) |
|---|---|---|
| you are ahead | İyi ki altın almamışım. | Aynı parayla **₺14.875** daha azınız olurdu. |
| you are behind | Keşke altın alsaydım. | Aynı parayla **₺14.875** daha fazlanız olurdu. |
| within 1 % | Fark etmezmiş. | Altın alsaydınız **₺812** daha fazlanız olurdu. |
| equal to the lira | Fark etmezmiş. | İkisi de aynı yere çıktı. |
| a past day | as above for that day | O gün **₺76.500** daha fazlanız olurdu. |

**Streak**: how long the side that leads has led. The history is thinned to 220 points, so the words are as coarse as the data: "Son bir haftada öne geçtiniz." / "Son bir haftada geriye düştünüz."; "2 haftadır öndesiniz."; from 60 days "14 aydır geridesiniz."; from two years "2 yıldır öndesiniz."; never broken "İlk günden beri öndesiniz." None on a tie.

The sentence is an `h2`; its wrapper is `aria-live="polite"` and switched off while a day is read (the slider speaks then).

### 5.4 Reading a day

Pointer, touch and arrow keys are the chart's own, with the finger rule of `compare.md` 6.3 (a scroll is not a reading). While a day is held:

- label → the date, `2 Mart 2026`, 500, full strength; value → that day's, at once
- the change rows become `invisible`, not removed. On a drawn day with a purchase the first row says **AAPL aldınız** ("BIMAS ve AAPL aldınız", "3 hisse aldınız")
- sentence and detail for that day, no streak (`invisible`). The words keep their resting height through `min-height`: nothing on the page moves
- ladder values change, rungs stay
- on the land: the rule from the higher crest to the ground (1.25 px `--on-land` on 3.25 px `--seam` at 55 %), four dots, and only now the two unpicked paths as 1.25 px threads (`linePath` from `lib/spark.ts`, same two strokes), so their dots belong to something
- the pill fades; range and button stay from 1024, the word menu hides below

No floating box and no date pill (`dated`): the headline says both, in the place you are already looking at. The date ticks stay.

`aria-valuetext` through `say`: "2 Mart 2026, portföyünüz ₺195.560, altın ₺272.061. Keşke altın alsaydım." With hidden amounts: "2 Mart 2026. Keşke altın alsaydım."

Never print a *gain* for a past day (see 12).

### 5.5 The sun

While reading: the chart's own rule (it already stays under the words, `over.most`), with one correction it shares with `landing.md` 13: count **all** ridges, or it hides behind a higher neutral one.

At rest it stands over today's edge. Centre from the top: the lower number of `crest − r − 36` (phones 32) and `top edge of the highest rung − r − 14`, but never less than `words' end + r + 6` where the disc would come within 12 px of the words. Results in 4.3. On phones the second term may be ignored: the disc ends 6 px left of the rung's text.

### 5.6 Dates

Land under 380 px wide: first day ("3 Şub 2025") and "Bugün". Under 700: three. Otherwise five. First label at the text inset, the rest centred on their day.

### 5.7 `DayChanges` (new, `components/portfolio/DayChanges.tsx`): **Bugün Ne Değişti**

The answer to "+₺2.496, from where?"

- **Head:** title, link "Portföyüm" → `/portfolio`.
- **Yardstick:** BIST 100 −%0,03, Dolar 51,61 +%0,36, Altın +%1,22. 13 px, names muted, each a link to its page. On the title's line where it fits, else under it (`flex flex-wrap items-baseline gap-x-6 gap-y-1.5`). **Gold is its move in lira**, `(1 + ons %) × (1 + dolar %) − 1`: the user's day is in lira too. `InfoTip`: "Altının lira karşılığı, dolar kuru dahil."
- **Rows:** `SymbolRow lead="none"`. Symbol 16 / 600 over the company name 13 muted; right `+₺1.810` 16 / 600 over `+%2,54` 13 / 500. The holding's value is not here: it is not what changed today.
- **The rule is the measure.** The row's 1 px hairline carries a 3 px bar from the left, `bg-success` or `bg-danger`, width = |amount| / largest |amount|, at least 3 px (`absolute bottom-0 left-0 h-[3px] rounded-full origin-left`, `aria-hidden`). The day is readable without a number.
- Lots of one share are one row. Sorted by |amount|. Five rows, then **Diğer 35 Hisse** with the rest's sum and bar; with six shares show all six. **The column adds up to the hero's "Bugün"** (test it).
- Below 1024, 16 px after the last row: "Yatırım Ekle" at natural width (`lg:hidden`; the hero's is `max-lg:hidden`).

### 5.8 **İzlediklerim**

`SymbolRow` with `LandMark` (`shell.md` 7.5): the month as a small neutral land standing on the hairline, one scale for the list; price 16 / 600, today's percent 13. So the rule measures here too: there a bar, here a month. Largest move first (`DashboardPage.tsx:59-66`), three rows, five from 1280. Link "İzleme Listem". Label over the marks as in `shell.md` 7.5.

### 5.9 `EmptyLand` (new, `components/portfolio/EmptyLand.tsx`): a new account

Same box, no illustration. The land is what the market did with ₺10.000 (`useShowcase`, public, cached an hour), and it fills the screen: land = `clamp(188, left − 72 − 32, 560)`, without the 32 on phones.

- **İlk Yatırımınızı Ekleyin**, `h1`, 26 / 40 / 48 px
- "5 yıl önce altına konan ₺10.000 bugün ₺96.324. Sizinki ne oldu?" Every figure from the data; the strongest of gold, dollar, BIST 100 (altına / dolara / BIST 100 endeksine)
- **Yatırım Ekle** (filled, 48 px as `size="lg"`) and "Önce Karşılaştırma Yap" (`ghost`, → `/compare`)
- the strongest gold *behind* the two neutral others (`near` .45 and 1), so gold shows only where it won; level pill "Konan ₺10.000"
- ladder: three rungs as text and, on the level line, a hollow `--line-a` ring with **Sizin Yolunuz**, a button that opens the form. The empty place is theirs.
- showcase failed: title, "Eklediğiniz günden bugüne ne olduğunu burada görürsünüz." and the buttons on plain sky.

Under it only "İzlediklerim", if there is anything in it.

---

## 6. Copy

| Where | Text |
|---|---|
| document title, sr-only `h1` | Panel |
| label | Portföy Değeri |
| change rows | Bugün, Son Seans, Toplam |
| level | Koyduğunuz para |
| ranges | 3 Ay, 1 Yıl, Tümü |
| ladder | Portföyünüz, Altın, Dolar, BIST 100 |
| list titles | Bugün Ne Değişti, Son Seansta Ne Değişti, İzlediklerim |
| links | Portföyüm, İzleme Listem |
| fold | Diğer 35 Hisse |
| price missing | Fiyat Alınamadı |
| button | Yatırım Ekle |
| slider name | Grafikte gün seçin |
| history loading, after 2 s | Geçmiş değer hesaplanıyor… |
| portfolio failed | Portföy Alınamadı, Tekrar Dene |
| history failed | Geçmiş Değer Alınamadı, Tekrar Dene |
| watchlist failed | İzleme Listesi Alınamadı, Tekrar Dene |
| bought today | Yolunuz bugün başladı. / Manzara yarınki kapanışla yükselmeye başlar. |
| `missing > 0` | 2 hissenin fiyat geçmişi alınamadı, manzarada yok. |
| stale quotes | 3 hissenin güncel fiyatı alınamadı, alış bedeliyle sayılıyor. |
| empty watchlist | Takip ettiğiniz hisseler burada görünür. / Hisse Ekle |

**Bugün or Son Seans** is decided by `isTodaysSession` (appendix), once, for hero row and list title together. Nobody may see yesterday's figure called today's before 10.00, on a Sunday or on 29 Ekim.

---

## 7. States

| State | What is drawn |
|---|---|
| **Loading** | After 300 ms (`shell.md` 8). The hero's own box at its own height: CSS sky, flat horizon, the label, blocks in `bg-foreground/[0.07]` where value, rows and sentence will be. Lists: rows of blocks on their hairlines. Nothing moves when data arrives. |
| **Portfolio failed** | Hero box with `ErrorState variant="scene"`, no "Bugün Ne Değişti". Never an empty message. |
| **History loading** | Value, rows and lists complete; sky; the note after 2 s, 13 px muted. Sentence and ladder wait in their reserved place. |
| **History failed** | Value and rows as usual; compact `ErrorState` on `bg-background` in the land's place. |
| **One point** (bought today) | "Yolunuz bugün başladı." as the sentence, level line with your dot. |
| **No alternatives / one missing** | Your land and level, no sentence / two rungs. |
| **`missing > 0`, stale quotes** | The note, 13 px, first line under the dates. A stale row is last, "Fiyat Alınamadı", no bar, never ₺0. |
| **Market failed** | No yardstick, no error for it. |
| **Watchlist failed / empty** | inline `ErrorState` / one line and a text button. |
| **Hidden amounts** | `Masked`. Amounts go, percentages stay: "Bugün +%1,08", "Aynı parayla **%6,3** daha azınız olurdu.", rows show their percent. Land, bars and sentence stay. |
| **Losing portfolio** | Your land under the level, gold towering over it; your rung last. |
| **One holding** | One row, no bar: a full bar compares nothing. |
| **Forty holdings** | Five rows and "Diğer 35 Hisse". |
| **Flat day** | "Bugün ₺0 %0,00" muted; rows without bars, sorted by value. |
| **No `cost` in the answer** | Fallback: plot values, no level line, everything else as specified. |
| **Long numbers and names** | 4.4 and 5.2; company names truncate before the figure. |

---

## 8. Motion

`EASE_BRAND` = `cubic-bezier(0.22, 1, 0.36, 1)`.

| What | When | How |
|---|---|---|
| Sun walks from the first day to today, land under it | first visit of a session | existing sweep, 1700 ms |
| Rungs, dots, level | same visit | with the chart's `arrived`, opacity 400 ms, 60 ms apart from the top |
| Hero on later visits | mount | the final picture at once. A morning screen must not make you wait for your number twice |
| Value | a refetch changes it | 900 ms count (`SceneFigure`). Never counts up on mount, never while reading |
| Sentence | pick, range or refetch flips it | cross-fade 240 ms, no movement |
| Pick | tap a rung | gold leaves one land and enters the other, 400 ms `EASE_BRAND`; no mountain changes shape |
| Range | tap a word | lands morph 1100 ms (existing); overlay fades out 160 ms, back 300 ms after the morph |
| Reading a day | pointer, touch, keys | text and rule at once; sun follows (existing) |
| Bars | list enters the view, once | `scaleX` 0→1 from the left, 600 ms `EASE_BRAND`, 40 ms apart |
| Bar's ground | 8 px scrolled | 160 ms |

Under `prefers-reduced-motion` every row is its final state at once. Nothing loops.

---

## 9. Data

**One additive field.** The land needs the money put in, per day. `pkg/replay/replay.go`: `Point` gets `Cost float64` with `json:"cost"`; in `Build`, beside `p.Value += …`, `p.Cost += lot.CostTRY`; after the loop `p.Cost = round2(p.Cost)`. Extend `TestBuildSpendsTheSameLiraOnTheSameDays` with 100, 220, 220. No new endpoint, function, route or query.

Front end: `PortfolioHistoryPoint.cost?: number`; `normalizePortfolioHistory` passes it on and leaves it `undefined` when absent (never 0: that would draw value as gain).

| Function | File | Tests that matter |
|---|---|---|
| `nearlySame`, `insteadWords`, `leadOf`, `leadWords` | `lib/wish.ts` | sign both ways, the 1 % band, equal to the lira, `altın`, `BIST 100`, never broken lead |
| `gainsOf`, `rangesFor`, `boughtText`, `dayLines`, `inLira` | `lib/portfolio.ts` | no `cost` → null; a purchase between two drawn days belongs to the later one; lots merged; **sum of lines = sum of holdings** at 6, 7 and 40; stale last |
| `isTodaysSession`, `dayInIstanbul` | `lib/session.ts`, shared with `sessionShare` of the shell | 22.30 UTC is tomorrow in Istanbul; Saturday; a history from before the opening; a holiday the exchange clock does not know |
| `stackRungs` | `lib/ridge.ts` | order kept, no overlap, inside the bounds, four at one height |
| `landFor` | `lib/ridge.ts` | 188 and 380 at the ends |
| `formatSignedWholeLira` | `lib/format.ts` | `+₺1.235`, `−₺1.234` (U+2212), `₺0` without a sign |

---

## 10. Files

| Changed | What |
|---|---|
| `pages/DashboardPage.tsx` | `EmptyLand`, `ErrorState` or hero; then the two lists. 269 lines → about 120 |
| `components/portfolio/PortfolioHero.tsx` | rewritten |
| `lib/{wish,portfolio,ridge,format,api-normalizers}.ts`, `types/index.ts`, tests | 9. `HistoryRange` loses `'1A'` and `'6A'`; `lib/portfolio.test.ts:20` uses `'1A'` |
| `pages/PortfolioPage.tsx:100,430` | `searchParams.has('add')`, so the button opens the form |
| `index.css` | `--on-land` |
| `pkg/replay/replay.go`, `replay_test.go` | `Cost` |
| `CLAUDE.md` | "The dashboard is value, chart, market line and two lists" → "The dashboard is the value, the Keşke / İyi Ki sentence with its land, and two lists" |

**New:** `components/portfolio/{PathLadder,DayChanges,EmptyLand}.tsx`, `lib/session.ts`.

**Deleted:** `greetingFor`, `PULSE`, `MarketPulse`, the `PageHeader` call, both `Panel` cards and their `ShimmerTable`s; `RANGES`, `PLOT`, `Change` and the control strip in `PortfolioHero`.

**Reused:** `RidgeChart`, `SceneFigure`, `Page`, `Bar`, `SymbolRow`, `LandMark`, `Masked`, `InfoTip`, `Segmented`, `Button`, `ErrorState`, `Percent`, `assetName`, `spokenName`, `linePath`, `withLiveValue`, `useShowcase`.

---

## 11. Asks to whoever owns the scene code

Small and additive; defaults leave the other pages alone. In order of value:

| # | On `RidgeChart` | Until then |
|---|---|---|
| 1 | `others?: { id: string; values: number[] }[]`: neutral ridges on the *same* scale, ending today, `near` .1 and .45, behind `b` | leave them out; the dots and rungs carry them. Never use `far` here |
| 2 | `idB?: string` as the land's id, `glow` tweened per id over 400 ms, `paint` taking the b-land with the highest glow as `other`: the gold moves, the mountains do not | the gold land morphs into the other shape |
| 3 | `sun` may be a function of `RidgeView`; without it, with `exact`, the sun rests over the last day by the reading rule. Count all ridges | a fixed `sun={[today, 1.1]}` |
| 4 | `entrance={false}`: first frame is the last one, no fade | the walk plays on every mount |
| 5 | `dated`: no date pill, ticks stay | the pill repeats the headline's date |
| 6 | `say?: (day) => string` for `aria-valuetext` | it reads the gains as values, which is **wrong**: pass `masked` |
| 7 | reading rule in `--on-land` with a `--seam` casing; `children` before the canvas in the DOM (also asked by `landing.md` 13) | |

---

## 12. Needs a decision, not a designer

**What is "Toplam" made of?** `api/portfolio/index.go:192` prices a foreign share's cost at today's rate; `:318` at the rate of the day it was bought. On this account +₺76.900 against about +₺89.500, a ₺12.600 difference in the most important number after the value. The land uses the second, because "aynı parayla" is only fair that way. I recommend moving the summary to the purchase day's rate too; it changes figures people know, so it is the owner's call.

Until then this page prints **no gain for a past day and no amount on the level line**, so "Toplam" and the land never contradict each other in digits.

---

## 13. With the other pages

- **One vocabulary, three questions.** Panel says it for the *whole portfolio over time*, Portföyüm *per share*, İzleme Listem for *shares never bought*. All from `lib/wish.ts`, one limit (1 %, per `LEAD.md`).
- **One rival per session**, shared with Portföyüm; both start at the strongest, not at the dollar.
- **Order on Panel** is by today's effect, on Portföyüm by its own measure.

---

## 14. Considered and set aside

- **Value land in the new colours.** Still a slab. The drawing was the problem.
- **Land relative to the rival** (one ridge above or below it). Exact, but "how did I do" disappears.
- **The noun in the sentence as a picker.** Right where there is no ladder; here a second switch for the same thing.
- **The three alternatives as cards under the land.** Three equal boxes, and the heights lose their meaning.
- **Today as an intraday line.** We have no intraday history.
- **A filled button in the hero on a phone.** The screen is there to answer; the button comes after the answer.

---

## 15. Order of work, and when it is done

1. `Cost`, types, normalizer. 2. Pure functions with tests. 3. Hero at 390, then 1440, then between. 4. Lists. 5. New account and states. 6. Reading a day, on a real phone. 7. Sky behind the bar.

- [ ] 390×664: value, both changes, sentence, gold land, four rungs and the next title are visible without scrolling; nothing overlaps at 320, 360, 768, 1024, 1366×657, 1440, 1920
- [ ] adding a share today changes no height in yesterday's land
- [ ] dragging across a crossing flips the sentence on that very day, and nothing moves
- [ ] the rows of "Bugün Ne Değişti" add up to the hero's figure
- [ ] on a Sunday no "Bugün" stands beside an amount
- [ ] with hidden amounts no lira figure is in the DOM, `aria-valuetext` included
- [ ] with the API off: an error, never "Henüz pozisyon yok"
- [ ] "Yatırım Ekle" opens the form
- [ ] coming back from another page shows the land at once
- [ ] scrolling a phone (address bar moving) never resizes the land
- [ ] keyboard: ranges, button, slider, rungs, in reading order, with a visible ring in both themes

**Not checked by me:** nothing was run in a browser. Finger behaviour, the pick's cross-fade and the bar's change on scroll need the real app.

---

## Appendix: the functions

`leadOf`, `leadWords`, `gainsOf`, `rangesFor`, `boughtText`, `dayLines`, `stackRungs` and `isTodaysSession` were run in Node 22, the first ones on the real history (220 points, 2025-02-03 → 2026-12-24): gold ₺14.875, "2 haftadır öndesiniz."; dollar ₺41.351, "12 aydır öndesiniz."; BIST 100 ₺81.199, "10 aydır öndesiniz."

```ts
// lib/wish.ts (additions; SAME, gapOf and spokenName exist)
export const nearlySame = (a: number, b: number): boolean =>
  Math.abs(gapOf(a, b)) < SAME * Math.max(a, b, 1);

/** The whole portfolio against one other place for the same money, said by its owner. */
export function insteadWords(yours: number, theirs: number, symbol: string): string {
  if (nearlySame(yours, theirs)) return 'Fark etmezmiş.';
  return theirs > yours
    ? `Keşke ${spokenName(symbol)} alsaydım.`
    : `İyi ki ${spokenName(symbol)} almamışım.`;
}

export interface Lead {
  ahead: boolean;
  days: number;
  /** Never the other way round since the first purchase. */
  whole: boolean;
}

const DAY = 86_400_000;
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** How long the side that leads today has led without a break. */
export function leadOf(dates: string[], yours: number[], theirs: number[]): Lead | null {
  const last = dates.length - 1;
  const side = Math.sign(yours[last] - theirs[last]);
  if (last < 1 || side === 0) return null;
  let since = last;
  while (since > 0 && Math.sign(yours[since - 1] - theirs[since - 1]) !== -side) since -= 1;
  return { ahead: side > 0, days: daysBetween(dates[since], dates[last]), whole: since === 0 };
}

/** The history is thinned to 220 days, so the words are as coarse as the data. */
export function leadWords(lead: Lead | null): string | null {
  if (!lead) return null;
  const { ahead, days, whole } = lead;
  const where = ahead ? 'öndesiniz' : 'geridesiniz';
  if (whole) return days < 7 ? null : `İlk günden beri ${where}.`;
  if (days < 7)
    return ahead ? 'Son bir haftada öne geçtiniz.' : 'Son bir haftada geriye düştünüz.';
  if (days < 60) return `${Math.floor(days / 7)} haftadır ${where}.`;
  if (days < 730) return `${Math.floor(days / 30.44)} aydır ${where}.`;
  return `${Math.floor(days / 365.25)} yıldır ${where}.`;
}
```

`leadOf` always looks at the whole history, not at the chosen range.

```ts
// lib/portfolio.ts (additions)
/** What a path has made since the money went in. Null when the server did not send the cost. */
export function gainsOf(points: PortfolioHistoryPoint[], symbol?: string): number[] | null {
  if (points.some(({ cost }) => cost === undefined)) return null;
  return points.map(
    ({ value, alt, cost }) => (symbol ? (alt[symbol] ?? 0) : value) - (cost ?? 0)
  );
}

/** A range is offered only when there is more history than it shows. */
export function rangesFor(first: string, last: string): HistoryRange[] {
  const days = (Date.parse(last) - Date.parse(first)) / 86_400_000;
  return [...(days > 100 ? (['3A'] as const) : []), ...(days > 380 ? (['1Y'] as const) : []), 'ALL'];
}

/** What was bought between two drawn days: the history is thinned, purchases are not. */
export function boughtText(
  lots: Array<{ symbol: string; buyDate: string }>,
  day: string,
  before?: string
): string | null {
  const names = [
    ...new Set(
      lots
        .filter(({ buyDate }) => {
          const date = buyDate.slice(0, 10);
          return date <= day && (!before || date > before);
        })
        .map(({ symbol }) => displaySymbol(symbol))
    ),
  ];
  if (names.length === 0) return null;
  return names.length > 2 ? `${names.length} hisse aldınız` : `${names.join(' ve ')} aldınız`;
}

export interface DayLine {
  symbol: string;
  name: string;
  value: number;
  change: number;
  percent: number | null;
  stale: boolean;
  /** More than one: the folded tail. */
  count: number;
}

/** What moved the day: biggest first, the tail in one line. The lines add up to the day's total. */
export function dayLines(holdings: Investment[], most = 5): DayLine[] {
  const bySymbol = new Map<string, DayLine>();
  for (const { symbol, symbolName, currentValue, dailyChange, changePercent, stale } of holdings) {
    const line = bySymbol.get(symbol);
    if (line) {
      line.value += currentValue;
      line.change += dailyChange;
    } else {
      bySymbol.set(symbol, {
        symbol,
        name: symbolName,
        value: currentValue,
        change: dailyChange,
        percent: stale ? null : changePercent,
        stale,
        count: 1,
      });
    }
  }
  const lines = [...bySymbol.values()].sort(
    (a, b) =>
      Number(a.stale) - Number(b.stale) ||
      Math.abs(b.change) - Math.abs(a.change) ||
      b.value - a.value
  );
  // One left over is a line of its own, not "1 other".
  if (lines.length <= most + 1) return lines;
  const rest = lines.slice(most);
  const sum = (key: 'value' | 'change') => rest.reduce((total, line) => total + line[key], 0);
  return [
    ...lines.slice(0, most),
    {
      symbol: '',
      name: '',
      value: sum('value'),
      change: sum('change'),
      percent: null,
      stale: false,
      count: rest.length,
    },
  ];
}

/** Gold is quoted in dollars; its day in lira is both moves together. */
export const inLira = (percent: number, usdTryPercent: number) =>
  ((1 + percent / 100) * (1 + usdTryPercent / 100) - 1) * 100;
```

`HistoryRange` loses `'1A'` and `'6A'` (only this page uses the type). A stale share inside the folded tail counts as 0, as it does in the total; the note under the date strip names how many there are.

```ts
// lib/session.ts
const istanbul = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** `2026-12-24`: the calendar day in Istanbul, wherever the reader is. */
export const dayInIstanbul = (now: Date) => istanbul.format(now);

interface Session {
  now: Date;
  /** Last day in the price history, and when that history was fetched. */
  lastDay?: string;
  fetchedAt?: number;
  open: boolean;
}

/** The change shown next to the total belongs to today, not to the last session. */
export function isTodaysSession({ now, lastDay, fetchedAt = 0, open }: Session): boolean {
  if (lastDay === dayInIstanbul(now)) return true;
  // A history from before the opening cannot know; the exchange's hours do.
  return open && (!lastDay || now.getTime() - fetchedAt > 10 * 60_000);
}
```

`lastDay` = date of the last history point, `fetchedAt` = `history.dataUpdatedAt`, `open` = `market.data?.marketState === 'OPEN'`. A portfolio of nothing but round-the-clock coins is always today's.

```ts
// lib/ridge.ts (addition)
export interface Rung {
  /** Centre it would like to have, in pixels from the top. */
  y: number;
  height: number;
}

/** Labels of different heights: keeps their order, never overlaps, stays between min and max. */
export function stackRungs(rungs: Rung[], min: number, max: number): number[] {
  const order = rungs.map((_, i) => i).sort((a, b) => rungs[a].y - rungs[b].y || a - b);
  const groups: Array<{ items: number[]; centre: number; height: number }> = [];
  for (const i of order) {
    let group = { items: [i], centre: rungs[i].y, height: rungs[i].height };
    let above = groups[groups.length - 1];
    while (above && group.centre - group.height / 2 < above.centre + above.height / 2) {
      groups.pop();
      const items = [...above.items, ...group.items];
      const height = above.height + group.height;
      // Every member says where the group's centre should be; take the mean.
      let offset = -height / 2;
      let sum = 0;
      for (const j of items) {
        sum += rungs[j].y - (offset + rungs[j].height / 2);
        offset += rungs[j].height;
      }
      group = { items, centre: sum / items.length, height };
      above = groups[groups.length - 1];
    }
    groups.push(group);
  }
  const out = rungs.map(({ y }) => y);
  for (const { items, centre, height } of groups) {
    let top = centre - height / 2;
    for (const i of items) {
      out[i] = top + rungs[i].height / 2;
      top += rungs[i].height;
    }
  }
  let limit = max;
  for (const i of [...order].reverse()) {
    out[i] = Math.min(out[i], limit - rungs[i].height / 2);
    limit = out[i] - rungs[i].height / 2;
  }
  limit = min;
  for (const i of order) {
    out[i] = Math.max(out[i], limit + rungs[i].height / 2);
    limit = out[i] + rungs[i].height / 2;
  }
  return out;
}
```

```ts
// lib/format.ts (addition)
/** Whole lira with its sign: "+₺2.496", "−₺138", "₺0". */
export function formatSignedWholeLira(value: number): string {
  const whole = Math.round(toFinite(value));
  if (whole === 0) return formatWholeLira(0);
  return `${whole < 0 ? '−' : '+'}${formatWholeLira(Math.abs(whole))}`;
}
```

**Rounding.** Rows are rounded one by one, the hero's figure on its own, so the printed rows can differ from it by a lira or two. That is fine to the eye; the test compares the unrounded sums.
