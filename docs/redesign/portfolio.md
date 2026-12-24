# Portföyüm: build spec

Page `/portfolio`, with its buy, edit, sell and delete dialogs. Written 24 December 2026.
Pictures: `docs/redesign/portfolio-sketches/` (list in section 14). They are drawn from the
real tokens, typeface and the test account's figures, not screenshots. Frame, hidden amounts, buttons, dialogs and toasts
follow `spec/shell.md`; where this page needs something else it says so in section 12.

---

## 0. In one minute

**The list becomes a balance.** One line stands down the middle of the card. The page asks *"Keşke hangisinin yerine altın
alsaydım?"* and every share answers with a bar: to the right, in your colour, when you did better than gold; to the left,
in gold, when gold would have been better. The head counts them: **3 Keşke | 2 İyi Ki**. The word "altın" is a slot: dolar,
BIST 100 or any share.

Everything else gets quieter: no allocation bar, no second title, no kebabs, no permanent search. The dialogs become one
sentence, *"14 Mart 2025 günü 120 adet THYAO aldım, tanesi ₺262,50."*, with the price line as the date picker.

| Order | Work | Section |
|---|---|---|
| 1 | Four bugs, worth shipping alone: `?add=`, number reading, phone profit, hidden amounts | 1 |
| 2 | Server: `lots` and `with` on the existing history answer | 8 |
| 3 | `lib/balance.ts` with tests, `BalanceBar`, `BalanceList` | 3, 4, appendix |
| 4 | Header, question, page composition; delete the old parts | 3, 11 |
| 5 | Opened row with `ForkChart` | 5 |
| 6 | `TradeDialog` with `DayPicker` | 6 |
| 7 | Sattıklarım | 7 |

---

## 1. Today, judged

Scores: visual 5, hierarchy 4, originality 3, usability 4, detail 4. Tidy, and could belong to any broker.

**First read today:** the ₺ total (52 px, the same number as on Panel) and a full-width bar in five blues (y 319–331 at 1440).
**It should be:** the axis with "3 Keşke | 2 İyi Ki" and its bars.

Line numbers: `frontend/src/pages/PortfolioPage.tsx` unless another file is named.

### High

| | What | Where | Fix |
|---|---|---|---|
| 1 | **Panel's "Yatırım Ekle" opens nothing.** It links to `/portfolio?add=`; the empty string is falsy. | `:100`, `:430–432`; `DashboardPage.tsx:91,119` | `searchParams.has('add')`; the URL is the open state |
| 2 | **Turkish numbers are misread.** "1.250" is saved as 1,25; "1.250,50" is an error. | `:622–630`, `:833–836`, `:954–983`; also `AlertsPage.tsx:429` | `parseTrNumber`, appendix B |
| 3 | **The answer is the smallest text.** Profit is 13 px; on phones the lira profit is hidden. | `:566` (`hidden sm:inline`) | both figures at every width; the lead is the bar |
| 4 | **Five blues, one fact three times.** Bar, legend and the "Pay" column with mini bars all say the weight. In dark the last pieces nearly vanish. | `:312`, `:522`; `AllocationBar.tsx` | delete; the weight is one figure per row |
| 5 | **A past purchase cannot be entered with help.** The form shows today's price only, yet asks for the price of that day. | ≈`:691–712` | the price line is the date picker and fills in that day's close |
| 6 | **On a phone the list starts at y ≈ 604**: two rows above the tab bar. | portfolio-390-light | first row at 417, 3,9 rows |

### Medium

| What | Where | Fix |
|---|---|---|
| Three equal actions; on phones the main one is a bare "+" | `:223–242` | one button with words; CSV to the foot; the eye beside the number |
| Search, sort and "Açık 5 / Kapanan 0" for five rows | `:316–351` | search above 8 shares, tabs only once something was sold |
| Hidden amounts are blurred, flash on load, and leave quantity and price readable | `:106`, `:280,413,483,560,566` | `Masked`, section 9 |
| Three copies of the form; a tap outside throws typed input away | `:579–1090`, `:664` | one `TradeDialog` |
| About 315 px of empty row between name and sparkline | portfolio-1440-light | the balance lives there |
| Sale estimate ignores the buying commission | `:958–960` | section 6.4 |

### Low

Copy casing (`:254`, `:390`, `:444`) · "Satılacak Adet (en fazla 120,0000)" (`:1011`) · CSV writes the buying price as
"Güncel Fiyat" when no price came (`:148–192`) · 768: search cut to "Pozisyon a", SISE alone on a second legend line.

The half-drawn sparklines in the stills are the entrance animation, not a bug. There are no stills of the dialogs; those
findings come from the code.

---

## 2. Why this idea is ours

- It asks the product's one question about each thing you own. Nobody else's portfolio page has a "keşke" side.
- It measures. THYAO is **+%29,62** and green everywhere today, yet it sits **₺13.056 behind** gold. Only this view says so.
- It is one gesture with the rest: Panel says the sentence for the whole portfolio over time, this page says it per share.
- No land here: lists stay on neutral ground. The bar borrows only the two faces of the hills, lit and shaded.

---

## 3. The page

```tsx
<Page>
  <div className="flex flex-col gap-4 md:gap-6 xl:gap-8">
    <PortfolioHeader />          {/* on the ground, no card */}
    <section className="rounded-2xl border border-border bg-card p-5 md:p-6 lg:p-7">
      <WishQuestion />           {/* h2 + answer */}
      <BalanceList />            {/* or one share, empty, error */}
      <footer />                 {/* note + CSV */}
    </section>
  </div>
</Page>
```

### 3.1 Header

Where a page has a total, the total is the headline and the page's name is its label.

**Phone:** `grid grid-cols-[1fr_auto] items-center`. Row 1: `<h1 className="text-2xl font-semibold">Portföyüm</h1>` and the
button (44 px, icon and words, 134 px). Row 2: value 36/600 with the eye. Row 3: 13 px, one line, `gap-x-4 flex-wrap` (two
lines at 360).

**From `md`:** `<h1 className="text-sm font-medium text-muted-foreground">Portföyüm</h1>`, under it the value `text-4xl
font-semibold tabular-nums` with the eye (40 px ghost, 20 px icon). "Bugün +₺2.496,15 +%1,08" and "Toplam +₺76.901,21
+%48,85" at 15 px on the line below; from `xl` on the value's own baseline (`flex flex-wrap items-baseline gap-x-9`).
Button right, centred on the value line.

- Kuruş stay here: Panel shows whole lira, this is where the exact figure lives.
- "Maliyet" goes from the top. It is in each opened row.
- Eye: `aria-label="Tutarları Gizle"` / `"Tutarları Göster"`, `usePrivacy()`.

### 3.2 Question and answer

`<h2 className="wish-sm xl:text-[1.875rem]">` Keşke hangisinin yerine `<SentenceSlot tone="b" label="Neyin yerine?">altın</SentenceSlot>` alsaydım?

- Inside sentences `spokenName(wish)`, as a label `assetName(wish)` (both in `lib/symbols.ts`). Never hang a Turkish suffix on a name.
- **Default:** the strongest rival (`strongestOf`), the same rule as Panel. It is settled once per session in
  `stores/wishStore.ts` (`wish`, `settle(symbol)` keeps an existing one, `pick(symbol)`; sessionStorage), shared with
  `PortfolioHero`, so the word never changes under the reader when prices refresh.
- **Picker:** three rows, 48 px: name left, `gapWords(own, theirs)` right in 13 px muted ("₺14.879 daha az"). Hairline.
  Then `SymbolPicker` with "Başka bir hisse". The owned shares are allowed: they show "Aynı hisse" in their own row.

Answer, 15 px on phones, 16 px from `md`, muted with the figure in `text-foreground font-semibold`:

| Case | Text |
|---|---|
| Ahead | Hepsinin yerine altın alsaydınız bugün **₺14.879** daha azınız olurdu. |
| Behind | Hepsinin yerine altın alsaydınız bugün **₺14.879** daha fazlanız olurdu. |
| Within 1 % | Fark etmezmiş. Hepsinin yerine altın alsaydınız bugün **₺120** daha fazlanız olurdu. |
| Hidden | Hepsinin yerine altın alsaydınız bugün **%6,3** daha azınız olurdu. |

Figure: `gapOf` in `lib/wish.ts`. For the tie, export one helper `isSame(a, b)` from there; the condition is written twice today
(`verdictOf`, `gapWords`).

### 3.3 Head of the list

Two words stand at the axis: "3 Keşke" ends at it, "2 İyi Ki" starts at it. `21/600` phone, `24/600` md, `26/600` xl. Under them
"₺48.499 geride" and "₺63.378 önde", 13 px, 15 px at xl, muted 500. Below 340 px drop "geride"/"önde"; from ₺1 Mn compact.
Zero is said: "0 Keşke". Left from `lg`: "Portföydeki Payı", 13 px. Right: `SortMenu` as ghost, icon `ArrowUpDown` and "Farka
Göre"; on phones the icon only (44 px target, `aria-label="Sıralama: Farka Göre"`): the label would touch the count, and the
bars themselves show the order.

Hairline under it. Sticky `top-[var(--chrome-h)] z-10 bg-card`, only at `[@media(min-height:640px)]`.

Sorts: **Farka Göre** (default: most İyi Ki to most Keşke), Değere Göre, Kâra Göre, Getiriye Göre, Sembole Göre.
Search ("Hisse ara") appears above the head only with more than 8 shares.

### 3.4 Row

```
grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 pb-4 pt-3 text-left
xl:h-[4.5rem] xl:grid-cols-[14.5rem_minmax(0,1fr)_11.5rem_1.25rem] xl:items-center xl:gap-x-6 xl:py-0
```

| Part | Phone | md, lg | xl |
|---|---|---|---|
| Weight tile | none | from `lg`, 40 × 40 | same |
| Ticker | 16/600 + 16 px chevron | same | 16/600 |
| Second line, 13 muted, truncate | "200 adet" | "200 adet, alış ₺118,40" | same |
| Value | 16/600, whole lira | same | same |
| Profit | 13/500 "+₺49.370 +%208,49" | 15/500 | 15/500 |
| Strip | full width below, 18 px bar | 20 px bar | second column, 26 px bar |
| Row height | 96 | 100 | 72 |
| Between rows | hairline | hairline | none; the axis runs through |
| Chevron | beside the ticker | beside the ticker | 20 px, fourth column |

Weight tile: `grid h-10 w-10 place-items-center rounded-lg bg-muted text-xs font-semibold tabular-nums text-muted-foreground`,
"%31", under one percent "<%1". It is a figure in a tile, not the two-letter mark, so nothing depends on `SymbolMark`.

- **Several purchases of one share are one row** (by `baseSymbol`): "3 alış, 360 adet", percent = Σ profit / Σ cost.
- Hover `bg-accent/60 rounded-lg`, nothing grows. The whole row is one button inside an `h3`.
- `aria-label`: "THYAO, 120 adet, portföydeki payı yüzde 17, değeri ₺40.830, kârı ₺9.330, yüzde 29,62. Altın karşısında ₺13.056 geride."

**Dense, more than 12 shares.** xl: 52 px rows, bar 18, tile 40 × 28, name and quantity on one line, value and percent (one
decimal) in fixed right-aligned columns, lira profit only when opened. Phone: 62 px rows, one text line and a 14 px bar,
label 13/600: 5,8 rows visible.

### 3.5 Foot

"Kapanış fiyatlarıyla hesaplanır, temettüler sayılmaz." left, "CSV Olarak İndir" right (13 px, 500, muted, target 44 px). With
stale prices first: "1 hissenin fiyatı alınamadı, tartıya girmedi." No "Güncelleme: …" line (shell 8.5).

### 3.6 Measured positions

Drawn at each width with the new frame, five shares, y from the top of the viewport.

| | 390 | 768 | 1024 | 1440 |
|---|---|---|---|---|
| Content x | 16–374 | 112–744 | 112–1000 | 256–1408 |
| Card top | 215 | 210 | 210 | 198 |
| Question | two lines, 24 px | one line, 24 | one line, 24,6 | one line, 30, baseline 256 |
| First row | 417 | 379 | 383 | 388 |
| Card bottom | scrolls | 956 | 956 | 810 |
| Strip | 318 | 584 | 832 | 588 |
| Longest possible bar left / right | 57 / 120 | 161 / 278 | 260 / 427 | 157 / 274 |

At 360 the strip is 296 (48 / 107), at 320 256 (32 / 83), at 1280 428 (93 / 178), at 1536 684 (195 / 332). At 1440 × 900 the whole portfolio fits one
screen. An installed iPhone app loses 81 px to status and home bars and shows about three rows.

---

## 4. The bar

One hill lying down: foot on the axis, summit at your lead. Lit face above, shaded below.

- **Length** = the lead in lira. One scale for all rows and both sides, so bars compare honestly. Minimum 3 px, none at ₺0.
- **Label** beyond the tip, in ink, 15/600 (16 at xl), without a sign: the side already says it.
- **Axis** at 40 % of the strip. When the left needs more than 1,5 times the right it moves to 60 % (`scaleOf`).
- Never gold text: gold on white is 1,48 : 1.

| Token | Light | Dark |
|---|---|---|
| yours | `--land-a-lit`, `--land-a-shade` | same names |
| the wish, lit | `--land-b-lit` | same |
| the wish, shaded: **new `--wish-face`** | `var(--line-b)`, 3,12 : 1 on white | `var(--land-b-shade)`, 6,92 : 1 |
| axis | `foreground / .5`: 3,32 | 4,70 |

`--land-b-shade` alone is 2,17 : 1 in light; that is why the shaded face has its own token there.

```css
.balance { container-type: inline-size; position: relative; display: block; } /* font-size = the label's */
.balance > * {
  --room: calc(var(--tip-em) * 1em + var(--gap) + 0.25rem);
  --unit: min(
    (100cqw * var(--axis) - var(--room)) / max(var(--l), 0.001),
    (100cqw * (1 - var(--axis)) - var(--room)) / max(var(--r), 0.001)
  );
  --len: max(3px, var(--unit) * var(--lead));
}
.balance-half { position: absolute; top: calc(50% - var(--bar) / 2); height: var(--bar); overflow: hidden; }
.balance-half[data-side='a'] { left: calc(var(--axis) * 100%); right: 0; }
.balance-half[data-side='b'] { left: 0; width: calc(var(--axis) * 100%); transform: scaleX(-1); }
.balance-bar {
  position: absolute; inset-block: 0; left: 0; width: calc(100% - var(--room));
  transform: translateX(calc(var(--len) - 100%));
  transition: transform 0.6s var(--ease-brand);
}
.balance-bar[data-behind] { transform: translateX(-100%); transition: transform 0.22s ease-in; }
.balance-bar::before, .balance-bar::after { content: ''; position: absolute; inset: 0; forced-color-adjust: none; }
.balance-bar::before { background: hsl(var(--face-lit)); clip-path: polygon(0 0, calc(100% - var(--tip)) 0, 100% 50%, calc(100% - var(--tip)) 100%, 0 100%); }
.balance-bar::after { background: hsl(var(--face-shade)); clip-path: polygon(0 72%, 100% 50%, calc(100% - var(--tip)) 100%, 0 100%); }
.balance-tip { position: absolute; top: 50%; translate: 0 -50%; white-space: nowrap; }
.balance-tip[data-side='a'] { left: calc(var(--axis) * 100% + var(--len) + var(--gap)); }
.balance-tip[data-side='b'] { right: calc((1 - var(--axis)) * 100% + var(--len) + var(--gap)); }
```

The list sets `--axis --l --r --tip-em` from `scaleOf`; the row sets `--lead` = |lead| / most; faces come from the side.
`[--bar:18px] md:[--bar:20px] xl:[--bar:26px]`, `[--tip:12px] md:[--tip:13px] xl:[--tip:16px]`, `[--gap:8px] md:[--gap:10px] xl:[--gap:12px]`.
The bar slides out from behind the axis, so the tip keeps its shape at every length.

**Checked by arithmetic** for 8 sets of leads at 9 widths: every label keeps at least 4 px inside the strip. **Not checked in a
browser.** If the division of lengths in `min()` misbehaves, measure the strip once with a `ResizeObserver` and set `--len` in px.

---

## 5. An opened row

`?open=THYAO` in the URL (`replace`), one at a time, `aria-expanded`, `aria-controls`. The held-position card on the share page
(`StockDetailPage.tsx:387`) and Panel's rows can link here. No inner box: the axis stops, a hairline closes the block (308 px at xl).

**Left, indented 52 px at xl:**
- Verdict 21/600 (18 on phones): "Altın alsaydınız ₺13.056 daha fazlanız olurdu." or "İyi ki Aselsan almışsınız. Altın ₺38.092 daha
  az kazandırırdı." Within 1 %: "Fark etmezmiş. Altın alsaydınız ₺230 daha fazlanız olurdu."
- Muted 15: "THYAO %29,62 kazandırdı, altın aynı sürede %71,07 yükseldi." (kaybettirdi, düştü). Percentages from `paid`; for a foreign
  share begin "Lirayla bakınca".
- **`ForkChart`**: two paths from one purchase day, the shape of the logo. `line-a` and `line-b` 2,25 px, the ground between them
  `gap-a` or `gap-b`, end dots, end labels 40 px apart ("Altın ₺53.886", "THYAO ₺40.830"). 160 px high, 130 on phones. Axis: "14 Mart
  2025, ₺31.500" and "Bugün". Reads by finger, pointer and arrow keys with the existing slider pattern of `RidgeChart`.
  Histories give the shape only; both ends are pinned to the known figures. Straight lines until they arrive, and they stay if it fails,
  with "Fiyat geçmişi alınamadı." Several purchases step up at each one.

**Right, 288 px at xl, below elsewhere:** `dl` with Ödediğiniz (foreign: "$1.156,00, o günkü kurla ₺47.051"), Alış Fiyatı, Güncel Fiyat,
Bugün, Portföydeki Payı (below `lg`), Komisyon and Not if present. Then **Sat** (`Banknote`) and **Düzenle** (`Pencil`), outline, equal
halves, 40 px (44 phone). Then two links in ink: "Karşılaştırmada Aç", "Hisse Sayfası".

"Karşılaştırmada Aç": build with `writeQuestion` from `lib/ask.ts`: `/compare?a=THYAO&b=GC%3DF&since=2025-03-14&amount=31500`.

With several purchases each is a line, "14 Mart 2025, 120 adet, ₺262,50", with its own Sat and Düzenle.

---

## 6. Dialogs: the sentence is the form

One `TradeDialog` with `mode: 'buy' | 'edit' | 'sell'`. Phone: sheet from the bottom. From 768: centred, **640 px** (ask the shell's dialog for
`size="wide"`; its 448 cannot hold sentence and chart). Sentence 24/600 on 41 px lines, 28/600 on 46 from 768.

### 6.1 Buy

1. Opened without a share: "Hangi hisseyi aldınız?", search field, eight quick shares with their month (`LandMark`).
2. "[Bugün ▾] [kaç] adet [THYAO ▾] aldım, tanesi [₺340,25]." After choosing a day: "[14 Mart 2025 ▾] günü [120] adet [THYAO ▾] aldım, tanesi [₺262,50]."

**`SentenceInput`** (`components/wish/`): an inline grid with an invisible mirror so the field is as wide as its text; `inputMode="decimal"`; same
size as the sentence, so iOS does not zoom; underline `foreground/.5`, `--ring` when focused; 44 px target; written properly on leaving.
**Day slot:** a transparent native `<input type="date">` over the word, `max` today.

**`DayPicker`:** the share's last 24 months, longer for older days. Before the chosen day the line is `foreground/.28`, from it on
`line-a` 2,5 px with `gap-a` under it: *from here on it is yours*. Knob r 11, target 44. Label "14 Mart 2025 kapanışı ₺262,50", kept inside the edges.
`role="slider"`, `aria-label="Alış günü"`, arrows one trading day, Page keys 20, Home and End, `touch-action: pan-y`. 118 px high on phones,
150 above.

- The price follows the day until it is typed; then a link "Kapanışı Kullan" appears.
- Closed day: "O gün borsa kapalıydı, önceki kapanış ₺262,50."
- Typed price more than 25 % away: "O gün kapanış ₺262,50 idi. Hisse sonradan bölündüyse adedi ve fiyatı bölünmüş haliyle yazın."
- No history: "Fiyat geçmişi alınamadı, fiyatı elle yazın." and "Tekrar Dene".

Below: "Bugünkü değeri **₺40.830** +₺9.330 +%29,62". Link "Komisyon ve Not Ekle" opens two ordinary fields.

### 6.2 Edit
Title "Alışı Düzenle". The share is plain text: the API cannot change it. Button "Kaydet" (`Check`). "Alışı Sil" at the left in `text-danger`.

### 6.3 Delete
`ConfirmDialog`: title "Alışı Sil", "THYAO, 120 adet, ₺40.830", "Bu işlem geri alınamaz.", Vazgeç and "Alışı Sil". One purchase is deleted, not the whole
share, so "Pozisyonu Sil" (shell 13) would promise too much here.

### 6.4 Sell
Title "Satış Ekle". Muted: "14 Mart 2025 alışınız, 120 adet, tanesi ₺262,50". "[Bugün ▾] [60] adet THYAO sattım, tanesi [₺340,25]." Chips **Çeyreği · Yarısı ·
Tamamı**. The chart starts at the purchase; yours is the part up to the sale. "Elinize geçen **₺20.415** +₺4.665 +%29,62", "Elinizde kalan **60 adet**".
Estimate: `(sell − buy) · qty · rate − buyCommission · qty / held − sellCommission`.

### 6.5 Rules
- Buttons: "Portföye Ekle" (`Plus`), "Satışı Kaydet" (`Check`). Phone: one full-width 48 px button. From 768: Vazgeç (outline) and the main one, right.
- Errors under the sentence after submit, focus on the first: "Adet yazın.", "En çok 120 adet satabilirsiniz.", "Fiyatı 312,40 gibi yazın.",
  "Satış günü alış gününden önce olamaz."
- A tap outside never discards typed input. Server messages are shown as they come.
- After saving: close, focus and scroll to the row; its bar slides out once history has the purchase. No toast for buy and edit, you see it. Sale: "60
  adet THYAO satıldı."

`?add=THYAO` (`StockDetailPage.tsx:249`, `WatchlistPage.tsx:357`) keeps working and starts at the sentence; `?add=` starts at the question.

---

## 7. Sattıklarım

`Segmented` "Elimdekiler 5 · Sattıklarım 3" appears only once something was sold. Full width above the question on phones, card's top right from `md`.

"Keşke hangisini satmasaydım?" · "Hiçbirini satmasaydınız bugün **₺4.860** daha fazlanız olurdu." · "Satışlardan kazancınız ₺X." (zararınız)

Same axis: left, gold, when the price rose after the sale. `(price today · rate today − sell price · rate that day) · qty + sell commission`, positive = Keşke. Row:
"60 adet, 12 Haz 2026", proceeds, realised profit. Prices from `useSparks`, rates from the USDTRY history only if a foreign share was sold.

---

## 8. Data: one source of numbers

`GET /api/portfolio/history` already works out each purchase's cost in lira and its worth in every alternative, then adds them up and throws the parts away. **Send the parts.** Same endpoint,
no new function, no new route.

```go
// pkg/replay: what one purchase cost, and what the same lira is worth elsewhere today.
type Outcome struct {
    ID   string             `json:"id"`
    Paid float64            `json:"paid"`
    Alt  map[string]float64 `json:"alt"`
}
func Outcomes(lots []Lot, prices map[string]Series, alternatives []string, date string) []Outcome
// per lot: CostTRY / alt.On(lot.Date) * alt.On(date), rounded to kuruş; same `usable` filter as Build
```

- `Lot` gets `ID`; `getHistory` selects `id::text`; the answer gets `"lots"`, dated as the last point. *(Draft, not compiled.)*
- Optional `?with=NVDA`: `finance.NormalizeStoredSymbol`, invalid → 400 "Geçersiz sembol", added to a **copy** of `alternatives`. `Handler` must pass `r` on.
- Test: the outcomes add up to Build's last point. Panel's spec adds `Point.Cost` in the same place; do both together.
- Client: `lots?: LotOutcome[]` in `PortfolioHistory` and `normalizePortfolioHistory` (`lib/api-normalizers.ts:216`); `usePortfolioHistory(enabled, extra?)`, key
  `[...queryKeys.portfolioHistory, extra]`. Read the wish's key from the answer's `alternatives` by `baseSymbol`.
- Requests: two on load, both already cached by Panel. One when a share is picked. Two or three when a row opens.

**Rounding.** The net is the difference of the printed totals (`gapOf`), so the sentence equals Panel's. A row's lead is the difference of its own two printed sums. ahead − behind = net, always;
the left sum may differ from its rows by a few lira.

---

## 9. States

| State | What you see |
|---|---|
| Loading | The real frame: question, "Keşke \| İyi Ki" without counts, axis, four quiet rows. From Panel everything is cached. |
| Holdings there, history not | Rows at once, sorted by value; bars when they arrive |
| History failed | "Altın geçmişi alınamadı." and "Tekrar Dene" in place of the answer; rows stay |
| Portfolio failed | `ErrorState` "Portföy Alınamadı" |
| Empty | Card **"İlk Hisseniz Hangisi?"**, "Eklediğiniz her hisse altınla, dolarla ya da başka bir hisseyle tartılır.", search, eight quick shares, link "Önce Karşılaştırma Yap". No header button, no ₺0. |
| One share | No list. "Keşke THYAO yerine [altın ▾] alsaydım?", answer with the reason, `ForkChart` 190 px, facts, actions in the card |
| Price missing | "Fiyat alınamadı" at the axis, no bar, out of the sums, said in the foot |
| No history for one | "Fiyat geçmişi alınamadı", no bar |
| Wish = the share | "Aynı hisse", no bar |
| Lead ₺0, bought today | "Fark yok", counted on neither side |
| All on one side | The other side stays empty and says "0 İyi Ki". That emptiness is the answer. |
| Hidden | `₺••••••`, label "Gizli". Quantity and buying price go too (they give the amount away); the second line becomes the company: "Aselsan". Percentages, weights, bars stay; tip labels and side sums go. In the opened row the ends read "+%71,07", "+%29,62". Unknown setting counts as hidden. |

---

## 10. Motion

| When | What |
|---|---|
| First load | Axis draws down 500 ms, bars slide out 700 ms `--ease-brand`, 45 ms apart, first ten rows |
| Another wish | Bars go in 220 ms ease-in; rows change places while nothing shows (`layout="position"`, none above 20 rows); out again 600 ms; amounts fade 200 ms |
| Row opens | Height 360 ms, then the fork draws from the purchase day 600 ms |
| Day picked | Knob and ground follow the finger, no easing |

The first and second explain: a bar leaves the axis because the axis is "no difference". Reduced motion: final state at once. No loops, no blur, nothing scales on hover.

---

## 11. Files

**New:** `components/portfolio/{PortfolioHeader,WishQuestion,BalanceList,BalanceBar,HoldingDetail,ForkChart,TradeDialog,DayPicker}.tsx`, `components/wish/SentenceInput.tsx`,
`lib/balance.ts`, `lib/parse-number.ts` (shell 6.3), `stores/wishStore.ts`, tests beside them.

**Changed:** `PortfolioPage.tsx` (1090 lines to about 150), `lib/wish.ts` (`isSame`; `parseAmount` calls the parser), `useQueries.ts`, `portfolioService.ts`, `api-normalizers.ts`, `types/index.ts`,
`PortfolioHero.tsx` (shared wish), `StockDetailPage.tsx:387`, `AlertsPage.tsx:429`, `sort-menu.tsx` (`variant`), `index.css`, `tailwind.config.js` (land colours),
`pkg/replay/replay.go`, `api/portfolio/index.go`.

**Deleted:** `AllocationBar.tsx`; `allocationOf` and its tests in `lib/portfolio.ts` (keep `sliceHistory`, `withLiveValue`, `alternativeOutcomes`); from this page the Pay column, sparkline, Alış Tarihi column, kebabs,
"Pozisyonlar", blur masks, "Kapanan 0", three form copies.

**Reused:** `SentenceSlot`, `SymbolPicker`, `SymbolSearch`, `Segmented`, `SortMenu`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `Money`, `Percent`, `AnimatedNumber`, `gapOf`, `gapWords`, `assetName`, `spokenName`, `companyName`, `writeQuestion`.
The CSV keeps its 12 columns, semicolon and BOM; a missing price is an empty cell.

---

## 12. With the other specs

| | |
|---|---|
| Shell 6.5, sort label on phones | exception here, reason in 3.3 |
| Shell 7.1, dialog 448 px | this one needs 640 |
| Shell 13, "Portföyünüz Boş", "Pozisyonu Sil" | replaced by 9 and 6.3 |
| Shell 7.5, `LandMark` in rows | `lead="none"`: the bar is this list's measure |
| Panel | same default wish, same sentence, whole lira there. Its list is today's change; this page does not repeat it |
| "Fark etmez" limit | one limit, in `lib/wish.ts` (1 % today) |
| Watchlist and alarms | same words Keşke and İyi Ki; share `DayPicker` and the chips |

---

## 13. Checks

**Vitest:** appendix A's cases (sides, merged purchases, same share, stale, just added, rounding, no −0) · appendix B's table · masked page contains no digit of an amount, quantity or buying price · `?add=` opens the dialog.
**Go:** outcomes add up; invalid `with` is 400.

**Done when**
- [ ] 390: button with words, lira profit on every row, at least 3,8 rows above the tab bar.
- [ ] 1440 × 900: five shares without scrolling.
- [ ] Total, sentence and Panel's sentence agree to the lira for all three rivals.
- [ ] THYAO against gold: ₺13.056 in the bar, the opened row and the compare link, apart from dividends (below).
- [ ] "1.250" adet saves 1250. Edit and save without a change keeps every figure.
- [ ] A purchase of 14 Mart 2025 entered with the finger alone, except the quantity.
- [ ] Bars correct at 320, 360, 390, 768, 1024, 1280, 1440, 1920, in Safari and Firefox.
- [ ] 1, 5 and 40 shares; all behind; one in dollars; a stale one; hidden; millions.
- [ ] Keyboard only, screen reader, 200 % zoom, reduced motion, forced colours, both themes.
- [ ] No blue except the button and focus.

**Risks**
- *It can read as scolding.* So the right side is as loud as the left, the default order starts with İyi Ki, and the sentence says "daha azınız olurdu" as readily.
- *Two measures in one row*: green profit beside a gold bar (THYAO). That is the insight, and the opened row explains it in one sentence.
- *Short bars at 320–360 px.* The label carries the figure.

**For the owner to decide**
1. **A foreign share's profit.** The list prices its cost at today's rate (`api/portfolio/index.go:192`): AAPL +%49,51. In lira actually paid it is +%89,60, and Toplam would be +₺89.515,87 instead of +₺76.901,21. I recommend the purchase day's rate; the bars already use it.
2. "Altın" is the ounce price times the dollar, not the jeweller's gram.
3. Dividends count on Karşılaştır (adjusted closes), not here. The two pages can differ by them; the foot says so.
4. A sale's answer reports commission in the trading currency, the lists in lira (`api/portfolio/item/index.go:354–356`).

---

## 14. Pictures

| File | Shows |
|---|---|
| `1-desktop-light.webp` | 1440, against gold |
| `2-desktop-dark.webp` | 1440 dark, against the dollar |
| `3-desktop-open.webp` | THYAO opened |
| `4-phone.webp` | 390 light, 390 dark, picker |
| `5-phone-open.webp` | opened on a phone |
| `6-dialogs-phone.webp` | choose, fresh, filled, sell |
| `7-phone-states.webp` | empty, hidden, sold |
| `8-dialog-desktop.webp` | buy, both themes |
| `9-tablet.webp` | 1024 and 768 with the rail |
| `10-dense.webp` | 22 shares |
| `11-one-loading-360.webp` | one share, loading, 360 px |

Invented for the pictures: the sold shares, the 22 rows, "Bugün +%0,86", the quick shares' months. Sheets are drawn at fixed height; the real height is the content, with 24 px between it and the button.
Extra white at the foot of a card is the canvas.

**The example's figures** (total ₺234.326,88; gold 219.447,81; dollar 192.971,89; BIST 100 153.124,34):

| | Value | Profit | Against gold | Against the dollar | Against BIST 100 |
|---|---|---|---|---|---|
| ASELS | 73.050 | +49.370 | +38.092 | +41.570 | +45.433 |
| AAPL | 89.207 | +29.541 | +25.286 | +29.541 | +41.916 |
| BIMAS | 15.790 | −4.690 | −10.287 | −9.892 | −5.099 |
| THYAO | 40.830 | +9.330 | −13.056 | −3.507 | +8.589 |
| SISE | 15.450 | −6.650 | −25.156 | −16.357 | −9.637 |
| **Net** | | | **+14.879** | **+41.355** | **+81.202** |

---

## Appendix A: `lib/balance.ts`

Ran in Node 22: 23 checks pass, among them 4.000 random portfolios for ahead − behind = net. Not run inside the repo.

```ts
import { formatCompactCurrency, formatWholeLira } from './format';
import { baseSymbol } from './symbols';
import { gapOf } from './wish';
import type { Investment } from '@/types';

/** What one purchase cost in lira on its day, and what that lira is worth elsewhere today. */
export interface LotOutcome {
  id: string;
  paid: number;
  alt: Record<string, number>;
}

export type RowState = 'ready' | 'pending' | 'missing' | 'stale' | 'same';

export interface BalanceRow {
  symbol: string;
  name: string;
  lots: Investment[];
  quantity: number;
  value: number;
  profit: number;
  profitPercent: number;
  weight: number;
  paid: number;
  /** The same lira in the wish, today. */
  wished: number;
  /** Whole lira, `value` less `wished` as both are printed. Positive when the share did better; 0 unless `ready`. */
  lead: number;
  state: RowState;
}

export interface Balance {
  rows: BalanceRow[];
  value: number;
  wished: number;
  /** Whole lira. ahead − behind = net, and net is the figure Panel prints. */
  ahead: number;
  behind: number;
  net: number;
  /** How many shares did better than the wish, and how many worse. */
  glad: number;
  sorry: number;
  stale: number;
  missing: number;
}

/** `settled` is false while the outcomes are still on their way. */
export function balanceOf(
  holdings: Investment[],
  outcomes: LotOutcome[] | undefined,
  wish: string,
  settled = true
): Balance {
  const byLot = new Map((outcomes ?? []).map((lot) => [lot.id, lot]));
  const groups = new Map<string, Investment[]>();
  for (const holding of holdings) {
    const key = baseSymbol(holding.symbol);
    groups.set(key, [...(groups.get(key) ?? []), holding]);
  }

  const rows = [...groups.values()].map((lots): BalanceRow => {
    const sum = (read: (lot: Investment) => number) =>
      lots.reduce((total, lot) => total + read(lot), 0);
    const known = lots.every((lot) => (byLot.get(lot.id)?.alt[wish] ?? 0) > 0);
    const state: RowState = lots.some((lot) => lot.stale)
      ? 'stale'
      : baseSymbol(lots[0].symbol) === baseSymbol(wish)
        ? 'same'
        : known
          ? 'ready'
          : settled
            ? 'missing'
            : 'pending';
    const value = sum((lot) => lot.currentValue);
    const cost = sum((lot) => lot.totalCost);
    const profit = sum((lot) => lot.profit);
    const wished = sum((lot) => byLot.get(lot.id)?.alt[wish] ?? 0);
    return {
      symbol: lots[0].symbol,
      name: lots[0].symbolName,
      lots,
      quantity: sum((lot) => lot.quantity),
      value,
      profit,
      profitPercent: cost > 0 ? (profit / cost) * 100 : 0,
      weight: sum((lot) => lot.weight),
      paid: sum((lot) => byLot.get(lot.id)?.paid ?? 0),
      wished,
      lead: state === 'ready' ? -gapOf(value, wished) || 0 : 0,
      state,
    };
  });

  const weighed = rows.filter((row) => row.state === 'ready');
  const total = (read: (row: BalanceRow) => number) =>
    weighed.reduce((sum, row) => sum + read(row), 0);
  const value = total((row) => row.value);
  const wished = total((row) => row.wished);
  const glad = weighed.filter((row) => row.lead > 0).length;
  const sorry = weighed.filter((row) => row.lead < 0).length;
  // Rows are rounded one by one, the net from the two totals; the odd lira goes to the left side.
  const net = -gapOf(value, wished) || 0;
  const ahead = sorry === 0 ? Math.max(0, net) : total((row) => Math.max(0, row.lead));
  return {
    rows,
    value,
    wished,
    ahead,
    behind: sorry === 0 ? 0 : Math.max(0, ahead - net),
    net,
    glad,
    sorry,
    stale: rows.filter((row) => row.state === 'stale').length,
    missing: rows.filter((row) => row.state === 'missing').length,
  };
}

/** The rival that would hurt most: worth the most today. Panel opens with the same one. */
export function strongestOf(alternatives: Array<{ symbol: string }>, outcomes: LotOutcome[]): string {
  const worth = (symbol: string) => outcomes.reduce((sum, lot) => sum + (lot.alt[symbol] ?? 0), 0);
  const [first] = [...alternatives].sort((a, b) => worth(b.symbol) - worth(a.symbol));
  return first?.symbol ?? 'GC=F';
}

/** The label at a bar's tip. The side says which way, so there is no sign. */
export function tipText(lead: number): string {
  const size = Math.abs(lead);
  return size < 999_999.5 ? formatWholeLira(size) : formatCompactCurrency(size);
}

/** Its width in em, from the typeface's tabular figures: digits and ₺ 0.6, points and spaces 0.3. */
export const tipEm = (text: string): number =>
  [...text].reduce((sum, char) => sum + (/[\d₺]/.test(char) ? 0.6 : /[.,\s]/.test(char) ? 0.3 : 0.9), 0);

export interface Scale {
  /** Where the axis stands, as a share of the strip. */
  axis: 0.4 | 0.6;
  /** Longest bar on each side, 0 to 1. */
  left: number;
  right: number;
  /** The lead that is 1. */
  most: number;
  /** Room for the widest label, in em. */
  tip: number;
}

export function scaleOf(leads: number[]): Scale {
  const left = Math.max(0, ...leads.map((lead) => -lead));
  const right = Math.max(0, ...leads);
  const most = Math.max(left, right, 1);
  return {
    axis: left > 1.5 * right ? 0.6 : 0.4,
    left: left / most,
    right: right / most,
    most,
    tip: Math.max(0, ...leads.map((lead) => tipEm(tipText(lead)))),
  };
}
```

## Appendix B: `lib/parse-number.ts`

```ts
/** What someone typed, read the Turkish way. `null` when empty, `NaN` when it cannot be read. */
export function parseTrNumber(text: string): number | null {
  const plain = text.replace(/[\s₺$€£]/g, '').replace(/^\+/, '');
  if (plain === '') return null;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(plain) && !/^0/.test(plain))
    return Number(plain.replace(/\./g, '').replace(',', '.'));
  if (/^\d+(,\d+)?$/.test(plain)) return Number(plain.replace(',', '.'));
  if (/^\d+\.\d+$/.test(plain)) return Number(plain);
  return Number.NaN;
}
```

| Typed | Read |
|---|---|
| `1.250` · `₺ 1.250` | 1250 |
| `1.250,50` | 1250,5 |
| `262,50` · `262.5` | 262,5 |
| `0.125` | 0,125 |
| `12.345.678` | 12345678 |
| empty | `null` |
| `-5` · `1,2,3` · `1.25.0` · `abc` · `5.` | `NaN` |
