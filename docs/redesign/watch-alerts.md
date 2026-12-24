# İzleme Listem, Fiyat Alarmları, Bildirimler: build spec

Written 24 December 2026 from the stills in `scratchpad/base/` and the source. The app was not run. Paths are relative to `frontend/src` unless they start with `api/` or `pkg/`. Line numbers are those of commit `ae16e84`; these three pages were untouched when I finished.

**Order of authority:** `LEAD.md`, then `shell.md` for the frame and controls, then this text, then the sketches. Sketches 1–9 were drawn before the new frame: they show the old sidebar, and the price paths between their real end figures are invented. Use them for proportion and colour only.

**Ready code:** `watch-alerts-code/` holds the logic with its tests and the drawings. Folded into a private copy of the repo, it passes the repo's strict `tsc` and all its suites in Istanbul, Auckland and Los Angeles time. The drawings were rendered as stills at every width below (`watch-alerts-10-bilesenler.webp`, `watch-alerts-11-cetvel.webp`). **Never run:** the hooks, dragging, and anything in a browser.

## 0. Verdict

| | Visual | Hierarchy | Originality | Usability | Detail |
|---|---|---|---|---|---|
| Today, all three | 6 | 5 | 3 | 4 | 5 |

Three tidy lists that could belong to any finance app. The watchlist knows the day you started watching each share and never says it. An alarm hides the only question it answers, "how far is it", in 13 px grey. The notifications page repeats a price that is already old.

## 1. What is wrong

### High

| # | What | Where | Fixed in |
|---|---|---|---|
| H1 | Alarms are only checked inside `GET /alerts`, and only these two pages ask for it, while the copy promises "uygulamayı açtığınızda". | `pages/AlertsPage.tsx:64,130`, `pages/NotificationsPage.tsx:245`, `api/alerts/index.go:290` | shell 5.1 |
| H2 | The list answers no question. `addedAt` arrives and no screen reads it. At 1440 about 420 px in the middle of every row are empty. | `pages/WatchlistPage.tsx:213-241` | 4 |
| H3 | An alarm that rang vanishes from the default view without a word. | `pages/AlertsPage.tsx:69,91-100` | 5, 6 |
| H4 | Turkish numbers are misread: "48.000" becomes 48, "1.250" becomes 1,25, "1.250,50" fails. | `pages/AlertsPage.tsx:429` | 5.5 |
| H5 | A target that is already true is accepted and rings at once. The test account shows "GARAN … ₺10,00 seviyesine ulaştı. Güncel fiyat: ₺140,70." | `pages/AlertsPage.tsx:427-436`, `api/alerts/index.go:508` | 5.5 |
| H6 | The price touched the target while you were away and nothing says so. NVDA's line does this in the still. | `api/alerts/index.go:419` | 5.3 |

### Medium

| # | What | Where |
|---|---|---|
| M1 | The alarm chart has no figure, no date and no target price. | `components/ui/target-chart.tsx` |
| M2 | Blue marks 52-week bars, targets and unread rows, none of which is yours or a button. The badge is red, which means loss. | `WatchlistPage.tsx:229`, `target-chart.tsx:31-40`, `NotificationsPage.tsx:322,343`, `DashboardLayout.tsx:404` |
| M3 | Phones lose the line and the range. Two searches sit about 150 px apart; at 768 the placeholder is cut to "Listede". | `components/ui/symbol-row.tsx:84`, `WatchlistPage.tsx:147-180` |
| M4 | Boxes in a box: "Alarmı Olmayan İzledikleriniz". | `AlertsPage.tsx:192-224` |
| M5 | Several ways to mark something read, and deletes that cannot be undone. | `NotificationsPage.tsx:76-131,190,363-370` |
| M6 | The right rail repeats the alarms page and starts 2 px higher than the feed. | `NotificationsPage.tsx:225,243-277` |
| M7 | Restarting an alarm whose last day has passed says "Alarm yeniden başlatıldı" and it expires at once. | `api/alerts/index.go:274,616` |
| M8 | An alarm's target cannot be changed. | `AlertsPage.tsx:113-124` |

### Low

- An alarm dies at the **start** of its last day (`api/alerts/index.go:517-529`). `min` allows today, the check refuses it (`AlertsPage.tsx:432,541`).
- Skeleton has 3 columns, the page 2 (`AlertsPage.tsx:153,177`).
- Header labels stand 2–3 px off their columns.
- A share without a price is sorted as %0 (`WatchlistPage.tsx:93-104`).

## 2. The idea: Beklemenin Üç Hâli

Waiting is always waiting against a level. Each page shows one line against one level, in another tense.

| Page | Level | Question | Silhouette |
|---|---|---|---|
| İzleme Listem | the price on the day you began | Did I miss it? | many lines hanging from one time ruler |
| Fiyat Alarmları | the price you wait for | How far is it? | one big measured gap to a gold shelf, in the empty future |
| Bildirimler | the price at which it rang | And then? | an open diary without cards, bells on the lines |

**Colour, all three pages**

- Gold lies only on the wish's side of a level. Area `fill-wish`, always with its edge `stroke-line-b` 2.2 px. Neither appears alone.
- Before the start: `muted-foreground/50`, 1.6 px. Below the level: ink line over `fill-muted`.
- Text is never gold. The answer "+%31,7" is ink: a missed rise is not your gain. Only today's change is green or red (`Percent`).
- No blue but the filled button and focus. New marks are ink dots.
- Solid gold on purpose: any gold dimmed towards the dark card turns brown. `--gap-b` in dark (`38 34% 20%`) is still that brown.

```js
// tailwind.config.js, colors
wish: "hsl(var(--land-b-lit))",
"on-wish": "hsl(var(--seam))",   // the bell on gold: 9.7:1 light, 12.4:1 dark
```

`styles.additions.css` goes into `index.css`.

## 3. Shared parts

### 3.1 The code folder

| File | Goes to |
|---|---|
| `lib/{level,ruler,since,watch}.ts` + tests | same path, new |
| `lib/alerts.additions.ts`, `lib/format.additions.ts` + tests | end of that file and suite |
| `lib/notifications.additions.ts` + test | replaces `groupByDay` and its suite once the page is rewritten |
| `lib/wish.additions.ts` + test | `lib/wish.ts`, below `gapOf`; `verdictOf` and `gapWords` then use `sameResult` |
| `hooks/useQueries.additions.ts` | `hooks/useQueries.ts`: `useAlerts({ watch })`, `useHistories` |
| `hooks/useAlarmWatch.ts` | belongs to the shell builder, a body to use or ignore |
| `components/ui/level-lane.tsx` | one line against one level (pages A and C) |
| `components/watch/TimeRuler.tsx` | the ruler |
| `components/alerts/{AlarmPicture,AlarmLane}.tsx` | open and folded alarm |

`formatDayMonth` is also planned in `account.md`: one function, this one. **Do not turn `combine` in `useHistories` into an inline function:** it would rebuild every line on every frame of a drag.

### 3.2 First, a small fix

`toDate` in `lib/format.ts` reads a bare `YYYY-MM-DD` as UTC, so west of Greenwich every date is a day early. Five existing tests fail in Los Angeles because of it, and the ruler's chip uses it.

```ts
const date = value instanceof Date ? value
  : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value);
```

### 3.3 `BellSwitch`

The two alarm pages are one place. Look of `Segmented` (shell 6.4), but links: `<nav aria-label="Alarmlar">`, two `Link`s, `aria-current="page"`.

- "Bekleyen 5" → `/alerts` (counts `ACTIVE` only) · "Çalan" → `/notifications`, with a 6 px ink dot when something is new, `aria-label="Çalan, 2 yeni"`.
- Fixed `layoutId="bell-switch"`, so the pill glides when both pages are loaded.
- It must not jump between the pages: title in a box `sm:min-w-[13.5rem]`, switch 24 px after it. Phone: under the title row, 16 px below.

### 3.4 Widths in the new frame

| Viewport | Content | Row layout | Lane | Open alarm picture |
|---|---|---|---|---|
| 390 | 358 | stacked, `px-4` | 324 | 324 × 232 |
| 768 | 632 | stacked, `px-6` | 582 | 582 × 280 |
| 1024 | 888 | columns | 382 | 510 × 320 |
| 1280 | 992 | columns | 486 | 582 × 368 |
| 1440 | 1152 | columns | 646 | 742 × 368 |
| 1920 | 1280 | columns | 774 | 870 × 368 |

Columns start at `lg`. One `ResizeObserver` on the lane column of the header gives every row its width; nothing is guessed from the viewport.

## 4. İzleme Listem

Sketches 1, 2, 3, 9.

### 4.1 Top

```tsx
<h1 tabIndex={-1} className="sr-only">İzleme Listem</h1>
<header className="lg:flex lg:items-start lg:justify-between lg:gap-8">
  <div className="min-w-0">
    <p className="wish-sm">Keşke <SentenceSlot label="Başlangıç günü">…</SentenceSlot> alsaydım.</p>
    <p className="mt-2 text-base text-muted-foreground sm:text-lg" aria-live="polite">…</p>
  </div>
  <div className="mt-4 flex shrink-0 gap-2 lg:mt-0">{/* SortMenu, then filled "Hisse Ekle" */}</div>
</header>
```

At 1440 the sentence starts at y 96, the card at about 209, and five typical rows end near 850. On a phone the card starts at about 286.

**The sentence answers itself.** `moodOf(10_000, total, previous)`:

| Result | Sentence | Answer |
|---|---|---|
| over +%1 | Keşke [izlemeye aldığım gün] alsaydım. | 5 hisseye eşit bölünen ₺10.000 bugün **₺11.083** olurdu. En çok kaçan **TUPRS**, +%31,7. |
| under −%1 | İyi ki [izlemeye aldığım gün] almamışım. | … bugün **₺9.554** olurdu. En çok düşen **TUPRS**, −%17,9. |
| between | stays as it was | … bugün **₺10.040** olurdu. Fark etmezmiş. |
| one share | as above | ₺10.000 bugün **₺12.480** olurdu. |

Figures bold in ink, names through `assetName`. The count holds only the rows that have a figure. While a hand drags, the words turn only after 150 ms of stillness, in a 200 ms crossfade; the slot stays put.

**The slot** opens a list with 44 px rows: İzlemeye Aldığım Gün, 1 Hafta Önce, 1 Ay Önce, 3 Ay Önce, 6 Ay Önce, 1 Yıl Önce, then a date field "Başka Bir Gün" (from the ruler's left end to yesterday). In the sentence: `sinceWords`. State lives in `?since=` and `?sort=` (`replace: true`), read with `readSince`. If no share has two closes since it was added, the default is "1 ay önce".

### 4.2 The card

`rounded-2xl border bg-card`, **not** `overflow-hidden` (it would kill the sticky ruler). Header and rows share:

```
px-4 md:px-6 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)_8.5rem_2rem] lg:gap-x-6 lg:items-center
```

**Header:** `sticky top-[var(--chrome-h)] z-10 bg-card rounded-t-2xl border-b border-border`, 60 px. "Şimdi" · `TimeRuler` · "O Günden Beri" right aligned. Labels 13 muted on the ruler's label line. Below `lg` only the ruler.

**Row from `lg`:** padding 14 px, lane cell at least 64 px, hairline between rows.

| Cell | Content |
|---|---|
| 1 | name 16/600; company (`describeSymbol`) 13 muted, truncated; price 15/500 in the share's own currency with `Percent` for today; note in quotes, 13 muted, one line |
| 2 | `LevelLane` |
| 3 | right aligned: "+%31,7" 21/600 ink, caption 13 muted |
| 4 | ⋮ |

**Row below `lg`:** first line: name and company left, answer and caption right, ⋮. Second: price and today. Then the lane at full width, 10 px below.

The name is a link to `/stocks/<symbol>` that covers the row (`after:absolute after:inset-0`, row `relative`); ⋮ lies above it. No tile, no `LandMark`: the lane is the mark.

**Menu:** Karşılaştır, Fiyat Alarmı Kur, Portföye Ekle, Not Ekle / Notu Düzenle, Listeden Çıkar (undo, shell 7.2). Never remove and re-add a share: it would reset `addedAt`.

**Captions:** added mode "103 günde", with a foreign share "190 günde, kur dahil". Date mode "o gün ₺138,42", foreign "kur dahil".

### 4.3 The shared scale

The same rise is the same height in every row: `laneScale(prices, perLog, min, max)`.

| Lane | perLog | min | max |
|---|---|---|---|
| under 360 | 84 | 36 | 120 |
| under 600 | 104 | 40 | 140 |
| wider | 130 | 44 | 150 |

7–14 rows × 0.7, 15 and more × 0.5. When `own` is true, the caption ends in "kendi ölçeğinde".

### 4.4 The ruler

`TimeRuler` is written. Time is not linear: `LENS = 0.5` gives the last month 29 % of a year's width. Setting it to 1 gives a plain axis everywhere.

- Added mode: thumb at "Bugün", every ring on its own day.
- Drag, tap or arrow keys: date mode. A dark date chip follows, a 1 px `foreground/20` line crosses all rows, all rings stand on it, sentence and figures follow live. Dragged back to "Bugün": added mode again.
- The ring's x is the chosen day; its height is the first close on or after it.
- Covers 365 days, or 730 if the oldest share was added earlier. Choose once per visit. **Limit:** a share added more than two years ago would need another step in `STOPS` (`rulerLabels`) before release.
- Vertical swipes scroll the page (`touch-pan-y`). No reading on hover.

### 4.5 Data

```ts
const [today] = useState(TODAY_ISO);
const from = dayBefore(today, span);
const shares = useHistories(items.map((item) => item.symbol), from, today);   // list order, never sorted order
const rates = useHistories([...new Set(items.map((i) => rateSymbolOf(i.currency)).filter(Boolean))], from, today);
// per share, memoised: watchLine(history, livePrice, ratesOrNull, today, span) → lanePoints → lanePaths
// per day change:      moveSince(line, day) → { start, change } | new | absent
```

Everything in the first memo is independent of the chosen day. A drag only changes `level`, `from` and the figures.

Wish figures are in lira with each day's rate, from adjusted closes, the same basis as Karşılaştır. `rateSymbolOf` is `undefined` for a currency without a pair: that row stays in its own currency, caption "kur hariç", and is left out of the money sentence. The same if rates fail.

### 4.6 Order

En Çok Kaçan (default), Eklenme Sırası, Bugün En Çok Yükselen, Bugün En Çok Düşen, Sembole Göre. Rows without a figure go last. The order is computed when the data has settled, when the choice changes and when the hand lets go; never on a price refresh. Up to 12 rows glide 450 ms (`layout="position"`). "Listede Ara" only above 12 shares.

### 4.7 States

| State | Screen |
|---|---|
| Loading | names and prices as soon as the list is there, a flat hairline in each lane, a skeleton line for the answer (after 300 ms) |
| Settled | rows move once, lines draw in. After 2.5 s start with what is there |
| Added today | history in grey, "Yeni eklendi", no figure |
| Not traded that day | "O gün borsada yoktu" (first close more than 10 days later) |
| History empty / failed | "Geçmiş yok" / "Geçmiş alınamadı", one "Tekrar Dene" in the header |
| No live price | `UnavailableValue`; the lane ends at the last close, caption "son kapanışla" |
| List failed | `ErrorState`, "İzleme Listesi Alınamadı" |
| Empty | "İzleme Listeniz Boş", "Bir hisse ekleyin, buradan takip edin.", then THYAO, ASELS, BIMAS as real rows in "1 ay önce" with outline "Ekle" |
| 40+ rows | `content-visibility: auto` with `contain-intrinsic-size`, presets switch without gliding |

**Deleted:** grid view and toggle, 52-week column, tiles, "Güncelleme", `ShimmerTable`.

## 5. Fiyat Alarmları

Sketches 4, 5, 6, 7, 9.

### 5.1 Page

"Fiyat Alarmları" · `BellSwitch` · right: filled "Yeni Alarm", with its word on phones too. No description. One card with all waiting alarms, nearest first (|remaining %|), paused ones last. The nearest is open. One open at a time. The order is frozen during a visit.

### 5.2 Folded row

Same columns as 4.2. Cell 1: name, then "₺400,00 üstüne çıkınca" 15 muted (may wrap). Cell 2: `AlarmLane`, `perLog` from 4.3. Cell 3: "%17,6" 21/600 and "yükselmeli" 13. Cell 4: chevron. The row is a `button` with `aria-expanded`; panel opens like `ui/disclosure.tsx` (grid rows 0fr → 1fr), 400 ms.

A target far outside the year is drawn with a cut connector. A target the year itself reached is never cut (tested: ₺420 against a peak of ₺424,25).

### 5.3 Open alarm

`lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)] lg:gap-10 py-6`. Below `lg` stacked: words, picture, buttons.

1. name 16/600, company 13 muted
2. "₺142,50 üstüne çıkınca çalacak." `text-2xl font-semibold`
3. "Şimdi ₺140,70" 15/500 and today's `Percent` (`useStockQuote`, open share only)
4. one fact, 15, from `alarmFact` on raw high/low:
   - missed: "Siz yokken bu fiyatı gördü: 15 Aralık, en düşük $118,25." with a gold disc on that day (not for a paused alarm)
   - last: "Bu fiyatı en son gördüğü gün: 4 Kasım, en yüksek ₺143,20."
   - never: "Son 1 yılda bu fiyatı hiç görmedi. En yükseği ₺355,50, 3 Ağustos." (BELOW: "En düşüğü")
5. "41 gündür bekliyor." and, if set, "Son gün 31 Aralık." 13 muted (`lastDayOf`)
6. "Hedefi Değiştir" outline, "Durdur" / "Başlat" ghost, "Sil" ghost with undo: "GARAN alarmı silindi."

`AlarmPicture` draws the rest: a year of ground, today's dot, empty space to its right, the gold shelf from the day the alarm was set to its bell, and between them the arrow with "%15,4" at 40 px and "düşmeli". Pass `alarmFact`'s `missed` to it. Closes are raw here, not adjusted.

### 5.4 Below the card

- Up to 3 alarms: one quiet line "Alarmı olmayan izledikleriniz" with at most 4 chips (plus icon and name) that open the form.
- `Disclosure` "Eski Alarmlar (1)": rung and expired ones, "Yeniden Kur" and delete. Needed because the server stops at 200.
- 13 muted: "Alarmlar uygulama açıkken denetlenir. Siz yokken görülen fiyatları burada yazarız." Ship this only together with `useAlarmWatch`.

### 5.5 The form: `AlarmComposer` in `AlarmDialog`

Dialog `kind="form" size="lg"`: picture 688 × 280, phone sheet 350 × 232.

1. Title "Yeni Alarm" or "Hedefi Değiştir".
2. `.wish-sm`: "[THYAO] [₺375,00] olunca haber ver." The first is a `SentenceSlot` with `SymbolPicker`. The second is an input with `slot-b`, sign outside, `inputMode="decimal"`, width from a hidden sizer. Reads with `parseAmount`, writes with `formatForInput`.
3. `AlarmPicture bare room={0.12} fit={fit}` with the handle laid over the end of the shelf.
4. Chips "Yılın Dibi", "%10 Düşerse", "%10 Yükselirse", "Yılın Zirvesi" (`niceTarget`, `extremeOf`). Phone: 2 × 2.
5. The fact line from 5.3.
6. Text button "Son Gün Ekle", then a date field, `min` tomorrow.
7. "Vazgeç", filled "Alarmı Kur" or "Hedefi Kaydet".

**The handle:** 32 px gold disc with up and down arrows, 44 px target, at x `width − 16`, y `frame.y(target)`. `role="slider"`, `aria-orientation="vertical"`, `aria-valuetext="₺375,00, %10,2 yükselmeli"`. While dragging, `target = round(frame.priceAt(y) / dragStep) * dragStep`, clamped to the picture, and **`fit` stays still**; on release `fit` follows the target in 300 ms. Arrows: one `dragStep`. `touch-action: none` on the handle only.

**The side is inferred** (`directionFor`). It is `null` within %0,1 of the price: keep drawing the last side, block the button and say "Hedef bugünkü fiyatın aynısı. Çizgiyi yukarı ya da aşağı taşıyın." Without a live price show two options, "Üstüne Çıkınca" and "Altına İnince", and no picture.

**Saving**

- New: POST. Change and "Yeniden Kur": POST the new one, then DELETE the old, so a failure never loses an alarm. At 200 alarms or 50 active ones the POST fails: show the server's message.
- "Durdur" and "Başlat": PATCH. "Başlat" opens the form instead when the last day has passed or the target is already reached.
- On success the arrows turn into the bell (200 ms), then the dialog closes.
- `/alerts?symbol=` keeps opening the form with that share.

### 5.6 States

| State | Screen |
|---|---|
| Empty | the form itself, inline, with the first watched share or THYAO; no "Yeni Alarm" above |
| Rang during this visit | row stays at the top: "Çaldı", bell on the shelf, link "Bildirimlerde Gör" |
| Paused | grey, dashed, "Durduruldu" |
| No price | "Fiyat alınamadı", target still shown, no percentage |
| No history | shelf, dot and gap without the line |
| Failed | `ErrorState`, "Alarmlar Alınamadı" |

**Deleted:** card grid, filter, description, "Koşul", inner boxes. `TargetChart` stays for the landing with the same props; give it the gold shelf.

## 6. Bildirimler

Sketches 8, 9.

### 6.1 Page

"Bildirimler" · `BellSwitch` · right: ghost "Tümünü Sil" → `ConfirmDialog` "Tüm Bildirimleri Sil".

Lead sentence, `text-xl sm:text-2xl font-semibold`, from `ringRecord`:

- some: "Çalan 5 alarmın 3 tanesinde, o gün alsaydınız bugün kârda olurdunuz."
- all: "Çalan 5 alarmın hepsinde, o gün alsaydınız bugün kârda olurdunuz."
- none: "Çalan 5 alarmın hiçbirinde, o gün alsaydınız bugün kârda olmazdınız."

Leave it out under 2 priced entries and on later pages. If there are more pages, it begins "Son 20 alarmın …". The number is the count of priced entries.

### 6.2 Diary, no cards

`lg:grid lg:grid-cols-[8rem_minmax(0,1fr)] xl:grid-cols-[10rem_minmax(0,1fr)]`. Left a sticky label 18/600 from `groupRings`: Yeni, Bugün, Dün, Bu Hafta, Ekim, Aralık 2025. Hairlines between entries.

Entry from `lg`: `grid-cols-[minmax(17rem,1fr)_minmax(14rem,22rem)_8rem_2rem] gap-x-6 items-center py-4`.

| Cell | Content |
|---|---|
| 1 | "**GARAN** ₺140,00 üstüne çıktı." 16; "Çaldığında ₺140,25, şimdi ₺140,70." 15 muted; "Bugün 11.42" or "22 Ekim 14.06" 13 |
| 2 | `LevelLane mark="bell"`, perLog 84, 40–84 px; level = the ring price, `from` = the ring day |
| 3 | "+%8,4" 21/600 ink, "çaldığından beri" 13 |
| 4 | ⋮: Yeni Hedef Koy, Bildirimi Sil (undo) |

Below `lg`: sentence and ⋮, time, then the chart with the figure beside it (18/600).

- Build the sentence from `data`, not from the stored message. Currency: the alarm with that `alertId`, else the history's.
- Figures in the share's own currency, raw closes. Take the price from `ringPrice`: after a bonus issue the stored one no longer fits. If `split`, leave out "Çaldığında …".
- Other notification types: their title and message as one quiet line.

### 6.3 Reading

Opening the page is reading it: after 1.2 s visible, mark all read, silently. Ids that were new on arrival stay in a ref, so "Yeni" and its dots last for the visit. Pager: "Daha Yeni", "Daha Eski".

**States.** Empty: "Henüz Çalan Alarm Yok" and "En yakını NVDA: $120,00 için %15,4 düşmeli.", or outline "Alarm Kur". History failed: sentence without chart, no figure. List failed: "Bildirimler Alınamadı".

**Deleted:** rail, filter, "Hepsini Okundu Say", per-row check and bin, tint, blue dot, icon tiles, `components/alerts/AlertRow.tsx`.

## 7. Motion

| What | Trigger | How |
|---|---|---|
| Lines | data settled | `lane-in` 0.9 s |
| Gold and grey | after them | `level-grow` 0.5 s from the level, 0.5 s + 40 ms per row, at most 8 |
| Ruler | drag | 1 : 1, one update per frame |
| Preset day | choice | 0.7 s `--ease-brand`, figures count along, up to 12 rows |
| Sentence turns | see 4.1 | 200 ms crossfade |
| Alarm opens | click | height 400 ms, arrow draws 600 ms |
| Bell | a real ring only | one 0.6 s swing |

No loops. Reduced motion: everything stands at its end, a preset day jumps.

## 8. Accessibility

The drawings are `aria-hidden`; every row says its figure and caption as text. Ruler and handle are sliders with spoken values. The live line speaks on release, not during the drag. Gold never carries meaning alone: position above the level does. Targets are 44 px on phones.

## 9. Files

- **Rewrite:** `pages/{WatchlistPage,AlertsPage,NotificationsPage}.tsx`
- **New:** the code folder (3.1), `components/watch/{WatchRow,WatchDialogs}.tsx`, `components/alerts/{BellSwitch,AlarmItem,AlarmComposer,AlarmDialog,BellEntry}.tsx`
- **Shared, small edits:** `hooks/useQueries.ts`, `lib/{wish,format,alerts,notifications}.ts`, `tailwind.config.js`, `index.css`, `components/ui/target-chart.tsx`
- **Delete:** `components/alerts/AlertRow.tsx`
- **`CLAUDE.md`, shared parts:** "`LevelLane` for a line against a level".

**Small server fixes in the existing handler, optional this round:** clear a passed `expires_at` on `ACTIVE`; let an alarm live through its last day in Istanbul; refuse a target that is already reached. If expiry changes, `lastDayOf` and its test change with it.

**Order:** 3.2 and the lib files · `LevelLane` and `TimeRuler` · İzleme Listem · `BellSwitch` · alarms · form · diary. Frame and controls from `shell.md` come first; until then use today's parts.

## 10. Accept it when

- [ ] 1440 × 900: sentence, answer and five shares visible without scrolling.
- [ ] Two shares that rose equally have equally high gold.
- [ ] Dragging the ruler with 20 shares stays smooth on a mid-range phone; a vertical swipe on it scrolls.
- [ ] A foreign share's figure matches Karşılaştır for the same days.
- [ ] `?since=2026-02-31` opens the added day.
- [ ] "48.000" is saved as 48.000. A target equal to the price cannot be saved.
- [ ] The target can be dragged from above to below today's price without the picture jumping.
- [ ] A failed "Hedefi Kaydet" leaves the old alarm in place.
- [ ] Switching Bekleyen / Çalan does not move the switch.
- [ ] Remove a share and undo: same place, same date.
- [ ] One share, 40 shares, a long company name, all down, one without a price, both themes, 390 / 768 / 1024 / 1440, keyboard, reduced motion.

## 11. Risks

- **The time axis is not linear**, the share's own page is. If readers trip over it, set `LENS` to 1.
- **Up to 100 history requests** for a full list: 6 at a time, cached 6 hours on the server and 30 minutes here. Measure with a real long list.
- **Much gold** if everything rose. It stays inside the lines, but look at it with 20 rows.
- **"Siz yokken gördü"** reads daily high and low, so it cannot say the hour. The server still rings only on a live price.

## 12. Seen, not mine

- `pkg/finance/yahoo.go:386` upper-cases the currency first, so `GBp` (pence) seems to become pounds: London shares would be 100 times too large in lira. From reading only; check with a real quote.
- `useHistories` and the share page share their cache only when both ask for the same dates.
