# Piyasa (`/market`) and share page (`/stocks/:symbol`): build spec

**In one line:** Piyasa answers *which one*, the share page answers *when*, Karşılaştır answers *instead of what*. All three with the same sentence, the same big figure and the same land.

Paths are under `./frontend/src` unless they start with `api/`, `pkg/` or `db/`. Colours are token names only. Widths assume the new frame (`shell.md` 3: rail 88, sidebar 224, `Page`, `--gutter`); section 9 says what to do if it is not in yet.

| Sketch beside this file | Shows |
|---|---|
| `market-stock-1-piyasa-1440.webp` | Piyasa, whole page, light |
| `market-stock-2-piyasa-1440-koyu.webp` | period "1 ay önce", dark |
| `market-stock-3-piyasa-telefon.webp` | 390: best share, 1 month dark, pointing at an owned share |
| `market-stock-4-piyasa-durumlar.webp` | 390: a fallen share, everything fell, ABD, forty shares |
| `market-stock-5-piyasa-768.webp` | 768 |
| `market-stock-6-hisse-1440.webp` | share page, a day to wish for |
| `market-stock-7-hisse-1440-iyi-ki-koyu.webp` | a day to be glad about, dark |
| `market-stock-8-hisse-telefon.webp` | 390: light, dark, "İyi ki" |
| `market-stock-9-hisse-tam-390-768.webp` | whole page at 390 and 768 |

The sketches are offline drawings with a port of the land painter, not the app. THYAO and AKBNK shapes are real, their dates are interpolated. Small lines, month figures and some prices are examples. **Where a sketch and the text differ, the text wins.** Known differences: the 768 share sketch lets the sentence run out of the card (it must wrap, 4.3); in sketch 2 the names over the ground sit too close to the money line (2.4 gives them room); in sketch 4 the name TUPRS starts at 6 px instead of 16.

---

## 1. Today

Scores for both pages together: **visual 5, hierarchy 4, originality 3, usability 6, detail 5.** Two tidy screens any broker could have. The product's own question exists on one of them, as a side note.

**Where the eye lands.** Piyasa: a block of pink and green tiles, then the same numbers again as a list. Share page: the price at 52 px, then a plain blue area. It should land on *ISCTR* with its gold summit, and on *₺4.048* with the sun over the day it comes from.

| Sev. | What | Where |
|---|---|---|
| high | **Changing the range prints a wrong amount.** The title says the new period at once, the figure still comes from the old one until the request returns | `StockDetailPage.tsx:359`, `placeholderData` in `useStockHistory` (`useQueries.ts`) |
| high | **One ranking, twice.** Map and list have the same order and the same numbers. At 390 the map is 712 px tall and the list starts near y 1250 | `MarketPage.tsx:102, 198, 305-356` |
| high | **The product's own answer is a footnote**: 26 px in a grey column; at 390 it starts near y 770, under the tab bar | `StockDetailPage.tsx:357-383` |
| high | **Hidden amounts are shown here.** Holding value and profit ignore `showPortfolioValue` | `StockDetailPage.tsx:385-398` |
| medium | "İzle" is wrong when you come from Piyasa: the link carries `THYAO.IS`, the list stores `THYAO` | `StockDetailPage.tsx:100-102` |
| medium | Settings promise a chart period of one month by default, so the page opens on 1 Ay for people who never chose | `StockDetailPage.tsx:77-79`, `V5:45`, `V7:127` |
| medium | Blue means "the share you bought"; here it paints any share, and two range bars | `StockDetailPage.tsx:342-345`, `range-bar.tsx:28-35` |
| medium | The curve is smoothed (`monotone`), the axis is cut but filled as an area, ticks have no ₺, and the axis takes 64 of 318 px on a phone | `StockDetailPage.tsx:313-350` |
| medium | 43 rows get six filters (cut at "D" at 390), four sorts, a second search field and "Hepsini Göster" | `MarketPage.tsx:200-277` |
| medium | Two markets with different hours in one map; indices and currencies in the grid *and* in the list | `MarketPage.tsx:170-198` |
| medium | "24,9 B" is a number of shares but reads as billions of money | `MarketPage.tsx:250-254` |
| low | "Yenile" returns the server's stored snapshot (2 min); "Güncelleme" on the share page is the time of the request; any failure reads "bulunamadı"; the partial-data hint cannot be reached by touch; three orphan tiles at 768; 560 px of nothing inside a row at 1440 | `MarketPage.tsx:126-151`, `StockDetailPage.tsx:193-210, 277` |

**Is the tile map the best form for "how is the day going"?** No. Equal tiles cannot show size, colour depth cannot be compared, and it does not say what the number means to you. "How is the day going" is three facts: how far the best got, how many rose, where yours are. A range of mountains shows all three in one look.

**Does the share page want a landscape?** Yes, one ridge, and it replaces the chart. The answer belongs *in* it: the money is the height between the day you choose and today.

---

## 2. Piyasa: the idea, "Sıradağ"

Every share is a mountain. Its height is what the same money became since the chosen moment. The ground is the money unchanged; what fell is a hollow under it. Lowest left, highest right, so the summit stands on the right and the sentence stands in the empty corner:

> Keşke [önceki kapanışta ▾]
> **ISCTR** alsaydım.
> İş Bankası › +%6,31
> ₺10.000 bugün **₺10.631** olurdu.

Point at any mountain and the sentence is about that one. There are exactly four, and they are the four things people say:

| | You do not own it | You own it |
|---|---|---|
| **Rose** | Keşke … ISCTR alsaydım. | İyi ki … ASELS satmamışım. |
| **Fell** | İyi ki … TUPRS almamışım. | Keşke … TUPRS satsaydım. |

Printed as %0,00: "Önceki kapanışta TUPRS alsam da aynıydı." or "… satsam da aynıydı."

**Why ours:** a heat map belongs to everyone. This needs the wish, the amount and your portfolio, and it is made of the same rock as the rest of the app.

**It is not a scene.** No sky and no sun: in this product the sun stands for a day, and this picture has none. It stands on the page's own ground, without a card.

### 2.1 Order of the page

1. Strip of ten instruments
2. `Segmented`: Borsa İstanbul | ABD
3. Sentence and range (one block)
4. Legend line
5. Ranking
6. Footnote

What is not scoped by the switch stands above it, everything under it is.

| | 390 | 768–1279 | ≥1280 |
|---|---|---|---|
| Space above the strip | 16 | 24 | 32 |
| Strip | 62 high, scrolls, `data-bleed="phone"` | scrolls | `grid-cols-10` |
| Gap | 16 | 24 | 24 |
| Switch | 44, `fill` | 40, natural width | same |
| Gap | 14 | 18 | 18 |
| Range | 340 high, full screen width | 400 | 440 |
| Sentence | `.wish-scene` 22/34 | 28/42 from 1024, 22/34 below | 32/46 |
| Share | `.figure` 60 | 96 | 112 |
| Verb | own line, 22 | on the share's baseline, 14 px after it | same |
| Lines under it | 15/22 | 20/30 | 20/30 |
| Legend | 20, then 16 | 20, then 28 | same |
| Row | 64 | 56 | 56, two columns, `gap-x-14` |

First screen at 390×664 holds everything down to the legend.

### 2.2 `MarketStrip`

`components/market/MarketStrip.tsx`. Links to `/stocks/…`, no card, no lines. Label 13 muted, value 15/600 `data-numeric`, change 13/500 coloured. Order: BIST 100, Dolar, Euro, Altın, BIST 30, S&P 500, Nasdaq, Sterlin, Gümüş, Brent. Labels from `assetName`, except "Brent" for `BZ=F` (use a small override in the component; "Petrol" stays right in sentences).

- Below `xl`: `no-scrollbar flex snap-x overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)]`, each `w-28 shrink-0 snap-start`, so the fourth is visibly cut at 390.
- Prices keep their own currency: gold is "$3.650,70". Currency pairs and indices have no sign.
- **One period per page:** the change follows the word in the sentence, like everything else.
- Missing instrument: leave it out. All missing: no strip.

### 2.3 The switch

`BIST` and `US` from `category`. Kept in the address: `?pazar=abd&donem=1a` (`1h`, `1a`), written with `replace`, so Back from a share returns to the same question. Defaults are not written.

### 2.4 `MarketRange`

`components/market/MarketRange.tsx`, one `<canvas>` with real text over it.

```ts
interface MarketRangeProps {
  shares: Array<Standing & { name: string; owned: boolean }>;  // ascending
  named: string | null;          // null: 'hiçbirini' or nothing
  onName: (symbol: string | null) => void;   // pointing
  onPin: (symbol: string) => void;           // click, tap
  children: ReactNode;           // the sentence
}
```

**Geometry**, `lib/range.ts`, appendix, tested with 8.000 random markets: `layoutRange` gives every peak its x, one pixels-per-percent for up and down, and the ground. Rules it guarantees:

- One slope for all: half a base is `.92 × height`, at least `.62 × pitch`. No tip is hidden, because the highest stands farthest back and is painted first.
- The mountain's right half ends at the edge of the picture at the latest: `min(half, width − x)`. The summit ends in a cliff and is never cut.
- No peak and no flank enters the sentence's corner. The corner is fixed per breakpoint and measured for the longest case, so pointing never changes the scale.
- A range that moved less than 2,5 % in all stays small. A quiet day looks quiet.

| | 390 | 768–1023 | ≥1024 |
|---|---|---|---|
| `width` × `height` | screen × 340 | content × 400 | content × 400, 440 from 1280 |
| `pad`, `under`, `air` | 16, 32, 14 | 8, 32, 14 | 8, 32, 14 |
| `words` | 250 × 196 | 470 × 226 | 580 × 262 |
| `most` | 96 | 96 | 96 |

(262 is the text, 232, plus 30 for the names that stand over the ground.)

**Painting**, `components/market/paint-range.ts`. Every mountain is one call of the existing `paintLand` (`scene/land.ts`), so it is the same rock:

- `heights`: 256 columns, 0 at both feet, 1 at the tip, tip at column `round(left / (left + right) × 255)`. Broken flank: at height share `t` take `max(0, t − min(1, 5t) × min(1, 6(1 − t)) × (.085 × n₇(t) + .04 × n₁₇(t)))`, where `n₇` and `n₁₇` are smooth noise with 7 and 17 steps, seeded by the letters of the symbol, another seed for the right flank. The outline is always under the straight line, so `layoutRange` stays true.
- `xOf`, `yOf` map to that mountain only; `left: 0`, `right: width`, `sunX: −width`, `reach: width`. Light always falls from the left.
- Colours: named and not owned `palette.b`; owned `palette.a`; the rest `mixFace(far, near, .35 + .65 × (1 − height / highest))`.
- Outline: named or owned 2 px in its `line`; others 1,25 px `--background` at 70 %, so neighbours stay apart.
- Hollows: the same outline mirrored under the ground, shallow in front of deep, two flat faces of `--line-a` mixed into `--background`: 15 % and 8,5 %. Named or owned: 42 % and 30 % with a 1,75 px `--line-a` line. Never red.
- Ground: 1,25 px `--foreground` at 60 %, full width, last.
- Paint at device pixels, repaint on size, theme, `named` and data. No WebGL, no loop.

**Names at the peaks**, HTML, 13 px, `aria-hidden`: from `xl`, when `pitch ≥ 52`, all of them; otherwise only the named one. Rising shares under the ground (baseline 21 px below), fallen ones over it (9 px above), always on the empty side. Named and owned 600 ink, others muted. Centred on the peak, kept 16 px inside on phones, 0 on wider screens. If two would touch, order of right: named, owned, higher.

**Pointing.** The whole block takes the pointer; the sentence's links and buttons lie above it.

- Mouse: `nearestTo(x)`; leaving returns to the pinned share, or to the opening one. Click pins.
- Touch: `touch-pan-y`, a horizontal drag scrubs and the last one stays.
- A list row under pointer or focus names its share too (`onPointerEnter`, `onFocus`), only from `md`.
- Keyboard: the list is the way. The canvas is `role="img"` with `aria-label="18 hisse, önceki kapanıştan bugüne. En iyisi İş Bankası, +%6,31. 16 yükselen, 2 düşen."`
- No live region: pointing is a visual act.

### 2.5 The sentence

`components/market/RangeSentence.tsx`; the `h1` of the page.

```tsx
<h1 className="wish-scene xl:text-[2rem]" tabIndex={-1}>
  {lead && `${lead} `}
  <SentenceSlot label="Dönem" …>{period}</SentenceSlot>{' '}
  <span className="max-md:block md:inline-flex md:items-baseline md:gap-3.5">
    <span className="figure [--most:3.75rem] md:[--most:6rem] xl:[--most:7rem]" style={{ '--n': 5 }}>ISCTR</span>
    <span className="max-md:block">{verb}</span>
  </span>
</h1>
```

`.figure` sizes by container, so the wrapper needs `.figure-room`. With `--n` fixed at 5 every share is equally big; only "hiçbirini" passes 9. Put `display: block` on its own line on phones. Text for screen readers is the same sentence, once.

- Ticker, not company, inside the sentence, as on Karşılaştır. The company stands right under it.
- **Line 1 under it:** link to the share page, company 600 + `ChevronRight`, then `Percent`. Target at least 44 px high (`.hit`).
- **Line 2:** "₺10.000 bugün **₺10.631** olurdu." Owned: "… **₺10.174** oldu." ABD: "$1.000 bugün **$1.014** olurdu."
- `wishWords(change, held)` goes into `lib/wish.ts`.
- **`held`** = an open lot with `buyDate` before the period's start. Someone who bought last week still wishes they had bought a month ago. **`owned`** (any open lot) decides the ink colour and the dot.
- When the lead is empty, the period opens the sentence: `toLocaleUpperCase('tr-TR')` on its first letter.

**The word** opens a popover with three rows, 44 px, period left, its winner right: "Önceki Kapanış · ISCTR +%6,31", "1 Hafta · …", "1 Ay · ASELS +%16,41". Check mark in ink. So the popover already answers.

| In the sentence | Column title | From |
|---|---|---|
| önceki kapanışta | Bugün | `quote.changePercent` |
| 1 hafta önce | 1 Hafta | sixth close from the end of `useSparks` |
| 1 ay önce | 1 Ay | first close of `useSparks`, at least 15 closes |

Not "dün": on Monday the previous close is Friday's. While the closes load, the two rows show no winner and choosing one keeps the old picture at 40 % opacity.

### 2.6 Legend and ranking

Legend: ink dot + "Sizdekiler" (only if you own one here), right "16 yükselen, 2 düşen", "Hepsi yükseldi" or "Hepsi düştü". 13 px muted. Flat ones are left out of both counts.

Ranking: `SymbolRow` with `LandMark` (`shell.md` 7.5) · symbol 16/600 + 7 px ink dot when owned (`sr-only` "Portföyünüzde") · company 13 muted · price 15/400, right edge 78 px from the end (92 from 768) · change 15/600 coloured. Head line: "Son 1 Ay", "Fiyat", "Bugün". Best to worst, all rows, no numbers.

- **The index is a row of the ranking**: "BIST 100 ——— −%0,03", 42 px, 13/600, 1 px `--foreground` line between. Above it: did better than the market. ABD: S&P 500. If it is missing, no line. `role="listitem"`, "BIST 100, −%0,03. Aşağıdakiler endeksin gerisinde."
- From `xl` two columns, filled downwards (`xl:columns-2` breaks rows; use two lists, first `ceil(n / 2)`), each with its head.
- Under the list, only when true: "4 sembolün fiyatı şu an alınamadı." 13/500.
- Footnote 13 muted, max 70ch: "Borsa İstanbul kapalı, fiyatlar son kapanıştan." (only when closed and BIST is chosen) · "1 hafta 5 işlem günü sayılır." (only then) · "Kur değişimi dahil değil." (ABD) · "Veriler Yahoo Finance üzerinden alınır ve 15 dakikaya kadar gecikebilir. Yatırım tavsiyesi değildir."

### 2.7 States

| State | What stands there |
|---|---|
| First load | Strip and list as skeletons (`shell.md` 8.2), sentence with an empty 60/112 px line, ground line drawn, no mountains; they rise out of it |
| Request failed, nothing cached | `ErrorState`: "Piyasa Verisi Alınamadı", "Fiyatlar şu an gelmiyor. Birazdan tekrar deneyin.", "Tekrar Dene" |
| Failed, old data there | Old data stays; line under the list: "Son güncelleme 14.32." |
| Everything fell, you own none here | "İyi ki önceki kapanışta **hiçbirini** almamışım." / "En iyisi bile geriledi:" / "Coca-Cola İçecek −%0,46". No gold. 6 px more space under the word for the ç |
| Everything fell, you own some | opens on the deepest one you do not own: "İyi ki … SISE almamışım." |
| Best one is yours | ink summit, "İyi ki … satmamışım." |
| One share | one mountain at the right, 96 px pitch |
| Forty shares | 9 px pitch on a phone, still one drag; list simply longer |
| A category is empty | `EmptyState`: "Fiyat Yok", "ABD hisselerinin fiyatı şu an alınamadı." The switch stays |
| Closes missing for a share | absent from the range for week and month, last in the list with `UnavailableValue` |
| Hidden amounts | nothing to hide: 10.000 is an example. The dot stays, a holding is not an amount |

### 2.8 Motion

| What | Trigger | How |
|---|---|---|
| Mountains rise | first sight | out of the ground (moved, clipped at the ground, shape unchanged), 700 ms `EASE_BRAND`, 18 ms apart, low to high; summit last, turns gold in 200 ms |
| New period or market | choice | sink 160 ms ease-in, rise 500 ms, no stagger |
| Pointing | pointer | colour and sentence at once, no fade |
| New prices (2 min) | data | order unchanged: heights 400 ms; else at once. Never while someone points |
| Reduced motion | | everything stands |

Render each mountain once into an offscreen canvas for the rise; do not run `foldsOf` per frame.

---

## 3. Share page: the idea, "Ne Zaman"

One ridge is the price. The sun stands over a day. From that day's price a line runs to today, and what stands above it is gold: **the gain, as land.** Move the day and sentence, amount, sun and gold move with it.

> Keşke [28 Ekim 2026 ▾] günü ₺10.000 ile alsaydım.
> **₺4.048**
> kazancınız olurdu. +%40,48

On a day dearer than today it turns around, exactly where the crest crosses today's height:

> İyi ki [2 Şubat 2026 ▾] günü ₺10.000 ile almamışım.
> **₺3.460**
> kaybınız olurdu. −%34,60

**The crest carries the verdict of every day:** gold where buying that day would have paid, ink where not. Its legend is a sentence of its own: "● 245 gün keşke ● 6 gün iyi ki". A year of prices answered at once, without reading an axis.

**Why ours:** a price chart shows what happened. This one shows what it would have meant, for each day, in lira.

## 4. Share page, part by part

### 4.1 Layout

| | 390 | 768–1279 | ≥1280 |
|---|---|---|---|
| Space above | 12 | 32 | 32 |
| Header | 98 | 90 | 90 |
| Scene | edge to edge, no radius | `rounded-3xl border border-border bg-card` | same |
| Text padding | 16, top 16 | 32, top 28 | same |
| `exact` land, edge | 232, 88 | 260, 126 | 300, 160 |
| `plot` | `{ top: 1, floor: .32 }` | same | same |
| Figure | up to 60 | up to 80 | up to 112 |
| Dates | 44 | 44 | 44 |
| Under it | ranges 44 `fill`; count; button | ranges / count + button right | one line: ranges, count, button right |
| Facts | 2 × 2 | 2 × 2, 4 from 1024 | 4 |

Order: header, scene card, holding line, facts, footnote. The scene is the only surface with a border.

### 4.2 Header

- Back: 44 px target, `ArrowLeft` 24, `-ml-2.5`, `aria-label="Geri"`. Keeps `goBack` (173–177).
- `h1` symbol 26/600, 32 from 768 (`displaySymbol`). Company 13 muted under it; beside it at 18 from 768. Truncates.
- Second line: price 26/600, change in money and percent 15/500, signed. No time here.
- Actions: **İzle**, **Alarm Kur**, **Portföye Ekle**, outline. Below 1280 icons, 44/40 px, with `aria-label` and hint. Watching: filled star in **ink**, "İzleniyor", `aria-pressed`. No yellow star: gold is the wish.
- Watch state compares `baseSymbol` on both sides. Toasts and `document.title` use `displaySymbol`.
- Gone: "Geri" row, letter tile, exchange chip.

### 4.3 The sentence on the sky

`.wish-scene`, so it wraps on phones and at 768: never set its size by hand. `SentenceSlot tone="b"` on a wish, `"a"` on a relief. Figure: `SceneFigure`, value `Math.abs(gain)`, `reading` while pointing. Line under it 16/24, 20/30 from 1280.

- Within 1 % (`SAME` in `lib/wish.ts`, one limit for the whole app): figure "Fark Etmezmiş", line "₺64 kazancınız olurdu. +%0,64".
- The figure is ink, the percentage green or red. Keep it out of the top fifth of the light sky, where green misses 4.5:1; its place under the figure is right.
- Add `whenWords(outcome, stake, currency)` to `lib/wish.ts`; the page builds no sentence itself.

**The word** opens a popover, rows 44 px: date and result right.

| Row | Example |
|---|---|
| En Ucuz Gün | 28 Ekim 2026 · +₺4.048 |
| En Pahalı Gün | 2 Temmuz 2026 · −₺230 |
| Dönemin İlk Günü | 24 Aralık 2025 · +₺2.544 |
| Aldığınız Gün | first open lot, only if inside the range |
| Başka Bir Gün | date field, `min`/`max` = first and last choosable day; a weekend takes the next trading day |

Two rows on the same day: the first one stays. The stake is not editable here; Karşılaştır does that.

**Opens on** the cheapest day, or the first day when the cheapest is the last one.

### 4.4 The land

- One neutral ridge, also when you own the share: ink on the crest already has a meaning here.
- Prices are `adjustedClose` as today, so dividends and splits do not fake a jump. If the chosen day's `close` and `adjustedClose` differ by more than 0,5 %, the footnote says "Temettü ve bölünmeler fiyata işlenmiştir."
- `withLivePrice` puts the live quote at the end: history is cached for 6 hours, the headline price is not. Both must show the same "today".
- **Two prices are the only axis**, right of the cut: "Bugün" / "₺340,25" and "28 Ekim" / "₺242,20". 13 over 15/600, 13 over 18/600 from 768; kept 42 / 54 px apart with `spreadLabels`; no kuruş from 1.000 on phones. `within` is not needed.
- Level: 1,5 px `--line-a` from the day's dot to today. Dots 5 px radius, ring 2,5 px `--background`, gold or ink by verdict.
- Handle: stem 1,25 px `--foreground` from the dot to a 28 px round ↔ handle on the ground line, `bg-background border-2 border-foreground`, target 44. The same handle as in İzleme Listem and Bütün Günler.
- After a dearer day the space between level and crest is filled with `--front-lit` at 42 %. No red land.
- No far mountains: other shares behind a share's price would be read as data.
- Dates: first choosable day left, "Bugün" under the cut. While a day is read its date stands in the sentence, so `RidgeChart`'s date pill is off here (`pill={false}`).

**Land reaches the edge, days start inside.** Fetch 7 % more days before the range. They are drawn but cannot be chosen or counted. Otherwise the first day's dot and handle are cut by the edge of a phone.

### 4.5 Choosing a day

| Input | Does |
|---|---|
| Mouse over the land | previews; leaving returns to the chosen day |
| Click | chooses |
| Touch | `touch-pan-y`; drag chooses, stays |
| ← → | 1 % of the days, Shift: one day; PageUp/PageDown 10 %; Home/End |
| Escape | back to the opening day |

`role="slider"`, `aria-label="Alış günü"`, `aria-valuetext="28 Ekim 2026, ₺242,20. ₺10.000 ile ₺4.048 kazancınız olurdu."` Today itself is not a choice.

The chosen day is kept in the address: `?gun=2026-10-28&aralik=1y`, `replace`. A new range keeps the day if it lies inside, else opens on its cheapest.

### 4.6 Ranges

`Segmented`: 1 Ay, 3 Ay, 6 Ay, 1 Yıl, 5 Yıl. **Opens on 1 Yıl.** Do not read `defaultChartPeriod`: nobody can tell a chosen "1 Ay" from the column's default. The setting then has no use left and goes with Ayarlar's row; the column can stay.

5 Yıl is weekly: "● 283 hafta keşke ● 36 hafta iyi ki", "… haftası" instead of "günü", 1 % step = 1 week. Count line 15 px; a zero side is left out ("Her gün keşke" / "Her gün iyi ki").

**Never an amount from another range:** while `isPlaceholderData`, sentence, figure, counts and button go to 40 % opacity, `aria-busy`, and keep the *old* range's words until the new data is there. The switch moves at once.

### 4.7 The one filled button

| You | Button | Goes to |
|---|---|---|
| own this one, or nothing | Altın ile Karşılaştır | `/compare?a=THYAO.IS&b=GC=F&since=2026-10-28` |
| own something else | GARAN ile Karşılaştır (largest position) | `/compare?a=GARAN.IS&b=THYAO.IS&since=…` |
| are looking at gold | BIST 100 ile Karşılaştır | `/compare?a=GC=F&b=XU100.IS&since=…` |

`encodeURIComponent` every value (`GC=F`, `^GSPC`). `since` is what `lib/ask.ts` reads; the old `from` still works but snaps to ready periods. Icon `GitCompare` (or `PathsIcon`), natural width at every size.

### 4.8 Under the scene

- **Holding line**, only if you own it: ink dot, "Sizde 120 adet var, değeri **₺40.830** +₺9.330", chevron, whole line links to `/portfolio`. 48 px, hairline below. The profit is left out at 390. All open lots with the same `baseSymbol` are summed. Hidden amounts: "Portföyünüzde var." and nothing else (`usePrivacy`, `shell.md` 5.3). `stale`: "Sizde 120 adet var, bugünkü değeri alınamadı."
- **Facts**, no boxes: Gün İçi, 52 Hafta, Açılış, Hacim. 13 muted over 15/600. Volume "21,1 milyon adet" (`Intl` `compactDisplay: 'long'` + "adet"); currencies and indices have none. A fact without a value is left out. "Önceki Kapanış" and "Piyasa Değeri" go: the first is in the change, the second is always 0.
- **Footnote:** "Veriler Yahoo Finance üzerinden alınır ve 15 dakikaya kadar gecikebilir. Yatırım tavsiyesi değildir." No time: the field is the request's, not the price's. (The sketch still says "Son fiyat 18.10.")

### 4.9 Other instruments

| | Stake | Words |
|---|---|---|
| BIST share | ₺10.000 | as above |
| Foreign share, gold, silver, oil | $1.000 | footnote "Kur değişimi dahil değil." |
| USD/TRY, EUR/TRY, GBP/TRY | ₺10.000 | "… ₺10.000 ile dolar alsaydım." Real money, answer in lira |
| Index | none | "Keşke 28 Ekim 2026 günü alsaydım." figure "%40,48", line "kazandırırdı." or "kaybettirirdi." No "Portföye Ekle" |

### 4.10 States

| State | What stands there |
|---|---|
| First load | header with symbol from the address, sky with flat horizon, card at full height |
| Quote 404 and history empty | "THYAX Bulunamadı", "Sembolü kontrol edin ya da arayın.", button "Piyasaya Dön" |
| Quote failed, history there | header without price line, last close as today, 13 px "Güncel fiyat alınamadı, son kapanış gösteriliyor." |
| History failed | header stays; in the scene `ErrorState variant="scene"`: "Geçmiş Fiyatlar Alınamadı", "Tekrar Dene". Ranges stay usable |
| Listed for less than the range | land starts at its first day, filling the width; date left says which |
| Fewer than 3 days | no scene: "Bu hissenin henüz geçmişi yok." and the facts |
| Every day cheaper than today | "Her gün keşke", gold crest throughout |
| ₺1.234.567 result | `.figure` shrinks by its number of characters |

The API answers 404 for *any* upstream failure (`api/stocks`). Tell the two apart by the history: if it has days, the symbol exists.

### 4.11 Motion

| What | How |
|---|---|
| First sight | the scene's own walk, `SWEEP_MS` 1,7 s, land appears under the sun; then the sun returns to the day (340 ms) and the gold rises from the level in 400 ms `EASE_BRAND`. Figure counts with it (`SceneFigure from={0}`) |
| Pointing, dragging | sun 90 ms, gold, level and text at once |
| Day from the popover | 500 ms `EASE_BRAND` for the day; sentence at once |
| New range | land morphs 1,1 s, gold fades out 120 ms and in 300 ms after it |
| Reduced motion | end state, no counting |

## 5. Asked of the scene owner

All additive; without the new fields nothing changes.

```ts
interface SceneRidge {
  /** Neutral land with the gain on it. Heights are fractions of the scene. */
  when?: { from: number /* column, fractional */; level: number; now: number; shown: number /* 0 … 1 */ };
}
```

In `paint()`, for a ridge with `when` (it has `ends`, no `tone`), after its land and cut:

```ts
const y = flatY(when.level);
const x = flatX(when.from);
const clipped = (box: [number, number, number, number], draw: () => void) => {
  context.save(); context.beginPath(); context.rect(...box); context.clip(); draw(); context.restore();
};
// The gain: the same rock in gold, from the day on and above its price.
clipped([x, 0, end + depth - x, y], () => {
  context.globalAlpha = when.shown;
  paintLand(context, { heights, xOf: flatX, yOf: flatY, left: Math.round(x), right: end, ground: height,
    sunX, reach: width, lit: palette.b.lit, shade: palette.b.shade, scale });
  /* and the cut again with palette.b.shade */
});
// The loss: pale air between the level and the crest.
clipped([x, y, end - x, height - y], () => {
  const air = new Path2D(); air.rect(x, y, end - x, height - y);
  air.addPath(outline({ heights, xOf: flatX, yOf: flatY, ground: height }));
  context.globalAlpha = 0.42 * when.shown;
  context.fillStyle = labToCss(palette.far.lit[1][0]);
  context.fill(air, 'evenodd');
});
```

The even-odd fill also paints rock *above* the level's rectangle; the clip removes it. Then the lines: level 1,5 px `palette.a.line`; crest twice, clipped at `flatY(when.now)`: above it `palette.a.line`, below it `palette.b.line`, both `LINE`. Set `globalAlpha` back to 1.

`paintLand` paints gold down to the ground here and the clip cuts it at the level. That keeps the folds in place while the day moves.

`RidgeChart` gets: `day?: number` and `onDay?: (day) => void` (a chosen day that stays), `first?: number` (days before it are scenery), `pill?: boolean`, `when?: boolean`. Cap the sun with its present rule (`over`). If landing's `rides` / `skylineAt` arrives, use it: over a valley it keeps the disc clear of the neighbouring peaks, which is what the sketches show.

Everything else (dot, stem, handle, two prices) is the page's, through `overlay`.

## 6. Data

No new endpoint. Everything comes from `useMarketOverview`, `useSparks`, `usePortfolio`, `useStockQuote`, `useStockHistory`, `useWatchlist`.

- `useSparks` for all 33 shares and 10 instruments: 43 of its 60 symbols, two upstream batches of 20 and one of 3, cached 30 min. Loaded with the page, for the small lands.
- Closes come without dates and may have gaps, so "1 hafta" is five sessions. The footnote says it.
- History `from`: range start minus 7 % of its days.

## 7. Files

| | |
|---|---|
| **New** | `lib/market-day.ts`, `lib/range.ts`, `lib/when.ts` + tests; `components/market/{MarketStrip,MarketRange,RangeSentence,Ranking}.tsx`, `components/market/paint-range.ts`; `components/stock/{WhenScene,DayPicker,HoldingLine}.tsx` |
| **Rewritten** | `pages/MarketPage.tsx`, `pages/StockDetailPage.tsx` (each under 200 lines) |
| **Changed** | `lib/wish.ts` (`wishWords`, `whenWords`), `scene/{renderer.ts,RidgeChart.tsx,RidgeScene.tsx}` (5), `SettingsPage` (chart period row goes) |
| **Deleted** | `lib/heat.ts`, `lib/heat.test.ts`; `hooks/useChartPalette.ts`; in `lib/chart.ts` `readChartPalette`, `axisDefaults`, `monthStartTicks`, `toIndexed`, `formatIndexedTick` with their tests; package `recharts` (this page was its only user; grep once more, also `manualChunks` in the Vite config) |
| **Stays** | `dateTickFormatter`, `downsample`; `RangeBar` and `SortMenu` (İzleme, Portföy) |
| **`CLAUDE.md`** | stack line without Recharts; scenes also on the share page; "Piyasa is a range of mountains without sky or sun: the sun means a day"; `useChartPalette` line goes |

Reused: `SentenceSlot`, `SceneFigure`, `RidgeChart`, `paintLand`, `scenePaletteFor`, `Segmented`, `SymbolRow`, `LandMark`, `Percent`, `Money`, `UnavailableValue`, `ErrorState`, `EmptyState`, `Page`.

## 8. Order of work and done when

1. The pure functions with their tests. 2. The four wrong things that need no design: amount while loading, hidden amounts, watch state, default range. 3. Share page. 4. Piyasa. 5. Delete. Then look at 390, 768, 1024, 1280, 1440 in both themes.

- [ ] Changing the range never shows an amount that does not belong to the words beside it
- [ ] Sentence, amount and gold flip at the same day, and at today's price
- [ ] On 1 Yıl THYAO (sample data): 245 + 6 = 251 choosable days, cheapest gives ₺4.048
- [ ] No mountain touches the sentence at 360, 390, 768, 1280, in the week and month views too
- [ ] An owned share that fell says "Keşke … satsaydım."
- [ ] With hidden amounts neither page contains a quantity or value of the portfolio, also not in `aria-*`
- [ ] "İzle" is right from Piyasa, search and İzleme Listem
- [ ] Nothing scrolls sideways at 320 except the strip
- [ ] Both pages work by keyboard alone and stand still under reduced motion
- [ ] One filled button on the share page, none on Piyasa

## 9. With the other specs, decisions, risks

- **If the new frame is not in yet:** content is 464 at 768 and 704 at 1024. Then use the 390 column of 2.1 and 4.1 up to 1279 (stage 340, `words` 250 × 196). Better: drive both pages by container width, not by viewport: compact below 600, medium below 960.
- **If `LandMark` is not in yet:** `Sparkline` 56 × 24 in its place.
- `shell.md` 5.4 puts the session mark on Piyasa's phone header. Piyasa has none; the footnote says it. Leave the mark out there.
- `verdictOf` limits differ between specs (1 %, 3 %, 0,5 %). This spec uses the one that exists: 1 %.

**For the owner:** (1) Ticker as the big word, company under it: recommended, because names from "V" to "Berkshire Hathaway" would need seven sizes. (2) "Aldığım gün" as opening day for owned shares: not recommended; the page would open on a different question for each share.

**Risks.** The opening day is the *cheapest* one, so the page always opens on the largest regret. That is the product's voice, but the sentence "6 gün iyi ki" and the footnote must stay. · A day with one outlier (+%20) makes all others small; true, and the list has the numbers. · Eighteen `paintLand` calls per repaint: measure on a cheap phone; if a drag drops frames, keep the neutral range as one bitmap and paint only the named mountain and those in front of it.

**Set aside.** Tiles sized by market value (says who is large, not how the day went). Company logos as peaks. A scene with sky on Piyasa (two suns, one without a day). Verdict stripe under the chart (the crest says it). Two handles for buying and selling day (Karşılaştır has it).

---

## Appendix: pure functions

Run in Node 22.24 against the sample year and 8.000 random ranges, all assertions passed. Import types from `@/types` where they exist; prettier them with the repo's flags.

### `lib/market-day.ts`

```ts
export type Since = 'close' | 'week' | 'month';
/** Sessions in a week, and the fewest closes that may be called a month. */
const WEEK = 5;
const MONTH_LEAST = 15;

/** Change in percent since the start of the period, or null when it cannot be known. */
export function changeSince(
  quote: { price: number; changePercent: number },
  closes: number[] | undefined,
  since: Since
): number | null {
  if (since === 'close') return Number.isFinite(quote.changePercent) ? quote.changePercent : null;
  const base =
    since === 'week'
      ? closes?.[closes.length - 1 - WEEK]
      : closes && closes.length >= MONTH_LEAST
        ? closes[0]
        : undefined;
  return base && base > 0 && quote.price > 0 ? (quote.price / base - 1) * 100 : null;
}

export interface Standing {
  symbol: string;
  change: number;
  /** In the portfolio since before the period began. */
  held: boolean;
}

/** Printed as %0,00. */
export const isFlat = (change: number) => Math.abs(change) < 0.005;

/** Best first; equal ones by name, so a refresh never swaps them. */
export const ranked = <T extends Standing>(all: T[]): T[] =>
  [...all].sort((a, b) => b.change - a.change || a.symbol.localeCompare(b.symbol, 'tr'));

/** How many shares did better than the index: the index row stands after them. */
export const aheadOf = (rankedList: Standing[], index: number): number =>
  rankedList.filter(({ change }) => change >= index).length;

/**
 * The share the page opens on. 'none' when everything fell and nothing is
 * owned: then the relief is about all of them.
 */
export function openingOf(all: Standing[]): string | 'none' | null {
  const list = ranked(all);
  if (list.length === 0) return null;
  if (list[0].change > -0.005) return list[0].symbol;
  if (list.every(({ held }) => !held)) return 'none';
  return ([...list].reverse().find(({ held }) => !held) ?? list[list.length - 1]).symbol;
}

/** The two regrets and the two reliefs. An empty lead starts with the period. */
export function wishWords(change: number, held: boolean): { lead: string; verb: string } {
  if (isFlat(change)) return { lead: '', verb: held ? 'satsam da aynıydı.' : 'alsam da aynıydı.' };
  if (held)
    return change > 0
      ? { lead: 'İyi ki', verb: 'satmamışım.' }
      : { lead: 'Keşke', verb: 'satsaydım.' };
  return change > 0
    ? { lead: 'Keşke', verb: 'alsaydım.' }
    : { lead: 'İyi ki', verb: 'almamışım.' };
}
```

### `lib/range.ts`

```ts
/** Half of a mountain's base as a share of its height: one slope for all. */
export const SLOPE = 0.92;
/** A range that moved less than this many percent in all is drawn small. */
const QUIET = 2.5;
const DIP = 10;

export interface RangeRoom {
  width: number;
  height: number;
  /** Empty space left and right, and the least room under the ground. */
  pad: number;
  under: number;
  /** Sky kept over the summit. */
  air: number;
  /** The corner the sentence stands in. */
  words: { width: number; height: number };
  /** Widest distance between two peaks. */
  most: number;
}

/** `changes` ascending. Peaks end at the right; nothing ever touches the words. */
export function layoutRange(changes: number[], room: RangeRoom) {
  const { width, height, pad, under, air, words, most } = room;
  const pitch = Math.min(most, (width - 2 * pad) / Math.max(1, changes.length));
  const xs = changes.map((_, i) => width - pad - pitch * (changes.length - i - 0.5));
  const high = Math.max(0, ...changes);
  const low = Math.max(0, ...changes.map((change) => -change));
  let scale = height / Math.max(QUIET, high + low);
  // Under the words the ground itself must fit too.
  if (low > 0) scale = Math.min(scale, (height - DIP - words.height) / low);
  changes.forEach((change, i) => {
    if (change <= 0) return;
    // A flank falls away from its peak, so one further right may stand higher.
    const past = Math.max(0, xs[i] - words.width) / SLOPE;
    const top = Math.max(air, words.height - past);
    scale = Math.min(scale, (height - under - top) / change, (height - DIP - top) / (change + low));
  });
  const ground = height - Math.max(under, low * scale + DIP);
  return { pitch, xs, scale, ground, tall: changes.map((change) => change * scale) };
}

/** Index of the mountain nearest to a pointer. */
export function nearestTo(x: number, xs: number[]): number {
  return xs.reduce((best, at, i) => (Math.abs(at - x) < Math.abs(xs[best] - x) ? i : best), 0);
}
```

### `lib/when.ts`

```ts
export interface DayPrice { date: string; price: number }

/** Drops days without a price and puts the live price on the end. */
export function withLivePrice(days: DayPrice[], live: number | null, today: string): DayPrice[] {
  const clean = days.filter(({ price }) => Number.isFinite(price) && price > 0);
  if (live === null || !(live > 0)) return clean;
  const last = clean[clean.length - 1];
  if (last && last.date.slice(0, 10) >= today) return [...clean.slice(0, -1), { ...last, price: live }];
  return [...clean, { date: today, price: live }];
}

export interface Outcome { value: number; gain: number; percent: number }

export function outcomeFrom(price: number, now: number, stake: number): Outcome {
  const value = price > 0 ? (stake * now) / price : stake;
  return { value, gain: value - stake, percent: price > 0 ? (now / price - 1) * 100 : 0 };
}

export interface Days {
  /** First day someone may choose, and the last one: today is not a choice. */
  first: number;
  last: number;
  cheapest: number;
  dearest: number;
  /** Days on which buying would have paid, and on which it would not. */
  wished: number;
  spared: number;
  /** Where the page opens. */
  opening: number;
}

/** `start` is the first day of the range; earlier days are only scenery. */
export function readDays(days: DayPrice[], start: string): Days | null {
  const last = days.length - 2;
  const first = days.findIndex(({ date }) => date.slice(0, 10) >= start);
  if (first < 0 || last < first) return null;
  const now = days[days.length - 1].price;
  let [cheapest, dearest, wished, spared] = [first, first, 0, 0];
  for (let i = first; i <= last; i += 1) {
    const { price } = days[i];
    if (price < days[cheapest].price) cheapest = i;
    if (price > days[dearest].price) dearest = i;
    if (price < now) wished += 1;
    else if (price > now) spared += 1;
  }
  // "Yesterday" is no wish worth opening on.
  return { first, last, cheapest, dearest, wished, spared, opening: cheapest === last ? first : cheapest };
}
```

`wishWords` moves to `lib/wish.ts`. Tests to carry over: opening share (best, all fallen with and without holdings, one, none, flat), the four sentences and the flat one, week and month from 22 closes and from too few, `layoutRange` keeps the corner free on random markets, live price on a new and on the same day, day without a price, cheapest day is yesterday, only one day.
