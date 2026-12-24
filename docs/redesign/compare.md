# Karşılaştır: build spec

Page `/compare`, and `/s/:token`, the public page a friend opens from a link.
Stills: `docs/redesign/compare-1…7-*.webp`, listed in section 14.

This page was being built from the stills while the spec was written, so the spec is a target **and** a review.
"On disk" means the state of 24 December 2026, 19:36; a copy with matching line numbers is in
`docs/redesign/tmp/compare/snap/`. Section 1 judges the *shipped* page (commit `ae16e84`)
and its line numbers belong to that commit.

---

## 0. Where it stands

**The page in one sentence.** The question is a sentence you can touch, the answer is one figure standing over the land
it was measured from, and under it a mountain says whether the wish is right or only the date was.

**Done and right, leave it alone**

- `lib/ask.ts`, `useComparison`, `sameMoney`, `swapSides`, `gapOf`, `verdictOf`, `rightOf100` (0 and 100 only without
  exception): the address bar is the question, a keyed query is the answer, sums add up, Adet is on the same money.
- `CompareScene`: `exact` land (the picture grows with its text), figure that walks with the sun and follows the finger,
  one breakpoint at 1280, sums under the dates below it, closed "Bütün Sayılar".
- `RidgeChart`: the sun stays below the text, date pill and "Bugün" stay inside the picture, your share always in front.
- `CompareSentence`: swap inside "yerine", options Tutar and Adet, gold, dollar and BIST 100 first for the wish.
- `WishList`: same rows for saved wishes and examples, the pattern as mark, renaming in the menu, one percentage
  everywhere. Swap answers at once, a reopened wish updates the address.

**Open at 19:42, in this order**

| # | Sev. | What | Section |
|---|---|---|---|
| 1 | high | `DashboardLayout` never sets `--gutter`, so the phone scene's negative margins are invalid: it stands 16 px inset with square corners and no side borders | 3 |
| 2 | high | After a failure the old pair's names and sums stand at full strength under the new sentence, next to a dead filled "Paylaş" | 9.1 |
| 3 | high | First press on "Bağlantıyı Kopyala" waits for a request; an iPhone then refuses the clipboard | 8.2 |
| 4 | high | Public page calls every failure a deleted wish | 9.2 |
| 5 | medium | "Kaydedildi" falls back to "Kaydet" a moment after opening a saved wish; a refresh allows saving it twice | 8.1 |
| 6 | medium | Switching to Adet turns ₺10.000 into 10.000 shares; two numeric dates in the sentence | 6.5, 6.4 |
| 7 | medium | Empty list after deleting the last row of page 2; phone rows wrap | 10 |
| 8 | medium | The list is pushed down 460 to 570 px when the answer arrives, also for links to `#gecmis` | 7.5 |
| 9 | medium | On the public page the words look tappable and are not | 9.2 |
| 10 | low | 14-character sum meets the sun at 1440; old sums not dimmed while waiting; date on the picture; view count | 6.2, 8.3, 9.2 |

**Closed while this was written** (checked in the source, not on screen): mountain colours (7.1), steps (7.2), touch on the
mountain (7.3), scrolling over the land (6.1), headline side on card, picture and list (7.4), card layout from `xl` (7.5), relief line and figure sizes (6.2),
count and land together (6.3), Bütün Sayılar (6.6). Their sections stay as the reason and the test.

---

## 1. The shipped page, judged

Visual 5.5, hierarchy 5, originality 6, usability 5.5, detail 5.

**Where the eye lands.** 1440: a two-line headline with kuruş ("Aselsan alsaydınız ₺3.732,53 daha fazlanız
olurdu."), then a decorative sun, then the mass of the land. 390: a 24 px sentence and a 28 px headline of nearly the
same weight, so two headlines and no answer; the land begins at y≈632 and the tab bar covers from 780, so 148 px of
it shows and THYAO's label is cut.

| Sev. | What | Where |
|---|---|---|
| high | Adet gives both legs the same share count, picks the winner by percent and prints the lira gap, so the sentence can be false | `api/compare/index.go` (`qtyA, qtyB = req.Amount, req.Amount`), `CompareResultView.tsx:66-70` |
| high | Any changed word, a swap and even saving replace the picture with three grey blocks | `ComparePage.tsx:526-534, 291-304` |
| high | On a phone the first screen shows the question twice and hides the land | `CompareResultView.tsx:38-41, 146, 150-174` |
| high | A refresh changes the question: server days in the URL, no amount type, `2.5` read back as 25 | `ComparePage.tsx:90-92, 130, 216-225, 326` |
| high | A failure is a toast that leaves; the page behind it becomes an example gallery | `:231-236, 574` |
| high | "Yan Yana" is eight rows of arithmetic, labels at x 313, numbers ending at 1382. It answers nothing the figure has not | `CompareResultView.tsx:84-132, 186-242` |
| medium | Date and amount are said in the sentence and again in the line above the headline | `:150-157` |
| medium | Sharing takes a dialog, a title, a save and a second button; no filled button on the page | `ComparePage.tsx:549-568, 805-857` |
| medium | The public page tells the friend "alsaydınız", repeats the title, counts views and offers "Tekrar Dene" on a dead link | `SharedScenarioPage.tsx:48-98` |
| medium | Four big example pictures already seen on the landing push the saved list to y 1765 on a phone | `ComparePage.tsx:595-622` |
| medium | Saved rows wrap, carry 32 px star and trash buttons, name the winner in coloured text, show a filter with nothing in it | `:657-753` |
| low | "Ons, vadeli, dolar alsaydınız" for gold | `symbols.ts` `companyName` in a sentence |

---

## 2. The idea: Keşke Dağı

On screen it is only called by its answer, **"Keşkeniz %59 Haklı"**.

A comparison answers for one buying day and one selling day. The mountain answers for all of them. Its base is the
timeline. Every point above the base is one trade: straight down to the left is the day you bought, down to the right
the day you sold, and the height is how long you held. The peak is the question you asked. Gold where the wish earned
more, your colour where yours did.

It says something no price chart says: *is this regret justified, or did you only pick an unlucky day?*

| Pair | Asked question | All days |
|---|---|---|
| THYAO → ASELS, 1 yıl | ₺3.732 daha fazla | 59 of 100: a coin with a small bias |
| THYAO → ASELS, 3 yıl | ₺67.625 daha fazla | 92 of 100: a real miss |
| GARAN → AKBNK, 1 yıl | ₺1.664 daha az | yours 70 of 100: a good choice, not luck |
| EREGL → TUPRS, 5 yıl | ₺222.736 daha fazla | 87 of 100 |

(Real series, every pair of days: 31.626 trades in a year, counted in 0,2 to 5 ms.)

**Why ours.** It needs two real histories of the same money and one question between them, which is exactly and only
what this product holds. Each pair weaves its own face, so the same shape 72 px wide is the mark of every saved wish. It
keeps the signature (gold, ink, a mountain made of prices) without being a second scene: no sky, no sun, flat diamonds on
the card, smaller, below the first screen.

**Limits.** "Denedik" describes days that were tried. Never write "ihtimal", "olasılık" or a future tense near it.

---

## 3. The page at each width

Order: **scene** (sentence, answer, land, sums, closed "Bütün Sayılar"), **mountain**, **Keşkelerim**. Nothing else. One
filled button on the page: Paylaş.

| | 390 (below 768) | 768–1279 | 1280 and up |
|---|---|---|---|
| Content width | 390, edge to edge | 464 at 768, 704 at 1024 | 960 at 1280, 1120 at 1440 |
| Scene box | touches the header and both edges, border below only | `rounded-3xl border` | same |
| Text padding | 16, top 16 | 32, top 28 | 32, top 28 |
| Sentence `.wish-scene` | 22/33, 600 | 22/33 | 28/42 at 1440, one line |
| Figure, at most | 60 px | 80 px | 112 px |
| Line under it | 18/26, 500 | 20/28 | 26/32 |
| Buttons, 44 px high | under the line, 12 px gap | same | on the sentence's row, right |
| Land, ground to peak | 264 | 264 | 320 |
| Today, from the right edge | 14 | 14 | 176 |
| End values | two columns under the dates | same | names and sums at the cut |
| Mountain card | padding 20, stacked, pattern 318 × 168 | padding 32, stacked, aspect 2.3 | text 272, pattern 744 × 328 |
| List row | 96, mark 72 × 36 | 84, mark 96 × 48 | 84, plus "Keşke %92" |
| Between sections | 24 | 24 | 24 |

At 390 × 844 the first screen should hold the sentence, the figure, its line, both buttons, the whole land and both sums.
With 44 px buttons and `min-h-[6rem]` on the answer block (`CompareScene.tsx:95`, today 6.75rem) the sums end at y≈770 and
the tab bar starts at 780; with 6.75rem they end at 782, under it. In the "İyi ki" case the extra line pushes the two
percents under the bar; accepted. Nothing else may be added above the land.

**`--gutter` (open, 1).** `CompareScene.tsx:77` uses `max-md:-mx-[--gutter]`. Set it on `<main>`
(`DashboardLayout.tsx:475`) next to the padding it mirrors: `p-3 md:p-4 [--gutter:0.75rem]` in compact mode, else
`p-4 md:p-6 lg:p-8 [--gutter:1rem]`. An unset
variable makes the whole margin declaration fall back to 0; it does not fail loudly.

---

## 4. Question and answer

The rule is in place: the address bar is the question (`since=12m`, `until`, `amount`, `type`), a keyed query is the
answer, old `from`/`to` links are read but never written. What is left:

- **Only `?b=`** is answered against BIST 100 (`ComparePage.tsx:47`). Nobody says "BIST 100 yerine THYAO"; people say
  "altın yerine". Use gold for either missing side, and BIST 100 only when the named side is gold itself:
  `symbolA: asked.symbolA || (asked.symbolB === GOLD ? INDEX : GOLD)`.
- **First visit with a portfolio**: when no question is remembered and the portfolio is already in the query cache
  (someone comes from Panel or Portföy), open on their largest holding with its own buying day and cost against gold:
  "Keşke 14 Mart 2025 günü ₺12.400 ile THYAO yerine altın alsaydım." Do not wait for the portfolio if it is not there;
  the example is fine. If amounts are hidden in settings (`showPortfolioValue === false`), use the day but ₺10.000.
- `keske:last-asked` survives a sign-out, so the next person on that browser opens on someone else's question. Remove it
  in `authStore.logout`.
- `GC=F` as a default: send one real `POST /api/compare` with it before release. The showcase already fetches gold and
  `ValidSymbol` accepts it, but I could not call the endpoint from here.

---

## 5. Numbers that agree with each other

In place; keep these as tests, because each one was wrong before.

| Case | Must give |
|---|---|
| `verdictOf(12543.6, 16276.4, 'THYAO').figure` | `₺3.732` (not 3.733: ₺12.544 and ₺16.276 are printed beside it) |
| 100 adet: A ₺30.000 → ₺33.000, B 100 × ₺10 → ₺15 | after `sameMoney`: B ₺45.000, "₺12.000 daha fazla". The raw answer says yours leads by ₺31.500 while naming B the winner |
| `swapSides(swapSides(x))` | `x` |
| 99,6 of 100 won | `99`, never `100` |
| list percentage | same as the card's, from the full series |

---

## 6. The scene

### 6.1 A scroll is not a reading (closed)

`RidgeChart.tsx:295` reads on `pointerdown`. The land is the lower half of a phone's first screen, exactly where a thumb
starts to scroll, and each scroll swaps the headline for "…, o gün satsaydınız." until the browser takes over. A mouse
reads at once; a finger reads after 8 px of sideways travel or 140 ms of rest.

```ts
const finger = useRef<{ x: number; y: number; timer: number; reads: boolean } | null>(null);
const pick = (clientX: number, stage: HTMLElement) => {
  const rect = stage.getBoundingClientRect();
  read(Math.round(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * last));
};
const down = (event: PointerEvent<HTMLDivElement>) => {
  const { clientX, clientY, currentTarget: stage } = event;
  if (event.pointerType !== 'touch') return pick(clientX, stage);
  const held = { x: clientX, y: clientY, reads: false, timer: 0 };
  held.timer = window.setTimeout(() => {
    held.reads = true;
    pick(clientX, stage);
  }, 140);
  finger.current = held;
};
const move = (event: PointerEvent<HTMLDivElement>) => {
  if (event.pointerType === 'touch') {
    const held = finger.current;
    if (!held) return;
    if (!held.reads) {
      const [dx, dy] = [Math.abs(event.clientX - held.x), Math.abs(event.clientY - held.y)];
      if (Math.max(dx, dy) < 8) return;
      window.clearTimeout(held.timer);
      if (dy > dx) {
        finger.current = null;
        return;
      }
      held.reads = true;
    }
  }
  pick(event.clientX, event.currentTarget);
};
const lift = () => {
  window.clearTimeout(finger.current?.timer);
  finger.current = null;
  read(null);
};
```

`onPointerLeave`, `onPointerCancel` and, for touch, `onPointerUp` call `lift`; clear the timer on unmount.

### 6.2 The answer block (mostly closed)

`CompareScene.tsx:103-123`

- **The relief line keeps its place while a day is read.** Today it disappears, the text gets one line shorter and the
  whole land jumps 24 px under the finger. Take the relief from today's values and give it `invisible` while reading.
- **Figure**: `[--most:3.75rem] md:[--most:5rem] xl:[--most:7rem]`. At `xl` its room is 1056 px and a 14-character sum
  (₺222.273.645) reaches into the resting sun: `xl:max-w-[60%]` on `.figure-room`, and move the line out of that box.
- **Line**: `text-lg` on phones, not `text-base`. It is the second most important text here and at 16 px it is smaller
  than the sentence it answers (22).
- **Waiting**: the figure dims to 40 percent, the old names and sums below and at the cut do not, while the sentence
  already names the new pair. Dim all of them together.

### 6.3 Figure and land arrive together (small)

`SceneFigure.tsx:14, 93` counts 900 ms with an ease-out; the land morphs 1100 ms with an ease-in-out
(`RidgeScene.tsx:15, 22`). The number is finished before the mountain has really moved. Export both from `RidgeScene` and
use them in the figure. The first walk is right.

### 6.4 Two days in the sentence (open, 6)

`24.12.2025 ile 23.12.2026 arasında` is a code, not speech, and at 22 px it is 330 px wide in a word that cannot wrap:
with its caret it does not fit a 360 px phone. `questionOf` makes it rare; when someone did choose a selling day, say it
where people say it, at the end:

> Keşke **24 Aralık 2025 günü** ₺10.000 ile THYAO yerine ASELS alıp **3 Ekim 2026 günü** satsaydım.

Both words open the same period picker. `periodWords` then only needs the buying day ("1 yıl önce" or "24 Aralık 2025
günü"); the tail is `alsaydım.` or `alıp <slot>3 Ekim 2026 günü</slot> satsaydım.` Same rule on the public page and in
the picture.

### 6.5 Pickers

- **Tutar to Adet** keeps the number, so ₺10.000 becomes 10.000 shares (`CompareSentence.tsx`, `onChange({ amountType })`).
  Carry the money over instead: `Math.max(1, Math.round(amount / a.startPrice))` and back with
  `Math.round(count * a.startPrice)`; `startPrice` is already in lira.
- **Aldığınız** gets a group **Elinizdekiler** above the search: up to four open holdings as `SymbolRow`. One tap fills
  share, buying day and cost. No group while the portfolio loads or is empty. With hidden amounts: share and day only.

### 6.6 Bütün Sayılar

- Drop **Kâr / Zarar** (`AllNumbers.tsx:26-29`): it is the sum minus ₺10.000, and the percent under each sum says it.
  Seven rows stay: Alış Fiyatı, Son Fiyat, Adet, En Yüksek Değer, En Düşük Değer, En Sert Düşüş, Yıllık Oynaklık.
- From `xl`: `xl:grid xl:grid-cols-[42rem_1fr] xl:gap-16`, table left, the sentences right. In a 1056 px table the eye
  loses the row between label and number.
- Sentences: "İkisi birbirinden büyük ölçüde bağımsız hareket etti (0,25)." Then "252 işlem gününün kapanışıyla
  hesaplandı, yabancı fiyatlar her günün kuruyla liraya çevrildi." Last, muted: "Geçmişi ölçer, geleceği söylemez."

---

## 7. The mountain: `AllDays`, `Weave`, `weave.ts`

### 7.1 Colours (closed)

`steps()` (`weave.ts:33`) mixes the weakest step half with the card, and `ASIDE` (`:30, 92`) mixes days outside the
chosen window to 30 percent. On the dark card weak gold becomes `rgb(127, 95, 49)`: the brown the owner has just
rejected, on the largest surface of the card. Outside the window it is peach `rgb(250, 215, 192)` in light and olive
`rgb(84, 76, 56)` in dark. A mixed gold is always brown or peach, so the steps need their own colours, all clean yellows,
and "not chosen" has to be neutral.

```css
/* light */                        /* dark */
--weave-b-1: 42 100% 73%;          --weave-b-1: 41 74% 46%;
--weave-b-2: 37 98% 58%;           --weave-b-2: 42 92% 58%;
--weave-a-1: 226 17% 61%;          --weave-a-1: 221 15% 34%;
--weave-a-2: 224 22% 38%;          --weave-a-2: 220 17% 57%;
/* third step in both themes: --line-b and --line-a */
/* outside the chosen days, both themes: wish side --muted, your side --input */
```

`ScenePalette` gets `weave: { a: [Lab, Lab, Lab]; b: [Lab, Lab, Lab]; aside: { a: Lab; b: Lab } }`, filled in
`readScenePalette()`. `paintWeave` then needs neither `under`, `steps` nor `ASIDE`. The two neutral greys keep the pattern
readable outside the window, so the chosen window lights up without the rest vanishing.

Your side is ink in light and silver in dark, as `--line-a` is now; the brief speaks of blue. Ink is the better choice
here: a second strong colour on the largest surface makes the card shout, and gold against ink also survives colour
blindness and black and white. If `--line-a` does become blue, redraw `--weave-a-1` and `-2` between `--muted` and it.

### 7.2 Steps that mean something (closed)

`leadScale` stretches three steps over whatever the pair has. For GARAN → AKBNK the strongest tone starts at a lead of 12
percent, so the calmest pair is painted like the wildest. Start at %10 and %50, and move out only where a pair goes far
beyond (3-year ASELS: %30 and %150). Replaces `leadScale` and today's `toneOf`; tested on eight real pairs.

```ts
/** From here on a lead is drawn in the second and in the third step. */
export type Steps = [number, number];
const CALM: Steps = [0.1, 0.5];

const gainOf = (from: number, to: number) => {
  const [low, high] = from < to ? [from, to] : [to, from];
  return low > 0 ? high / low - 1 : 0;
};

/**
 * %10 and %50 for an ordinary pair, so a calm pair looks calm. Where most
 * windows end far beyond that the steps move out with them, or the whole
 * picture would be one colour.
 */
export function leadSteps(ratio: number[]): Steps {
  const gains: number[] = [];
  for (let buy = 0; buy < ratio.length; buy += 1)
    for (let sell = buy + 1; sell < ratio.length; sell += 1)
      gains.push(gainOf(ratio[buy], ratio[sell]));
  if (gains.length === 0) return CALM;
  gains.sort((one, two) => one - two);
  const strong = Math.max(CALM[1], 0.4 * gains[Math.floor((gains.length - 1) * 0.8)]);
  return [strong / 5, strong];
}

/** 1, 2, 3 for the second share, −1, −2, −3 for the first, never 0. */
export function toneOf(ratio: number[], buy: number, sell: number, [second, third]: Steps): number {
  const gain = gainOf(ratio[buy], ratio[sell]);
  const step = gain > third ? 3 : gain > second ? 2 : 1;
  return ratio[sell] > ratio[buy] ? step : -step;
}
```

### 7.3 A scroll is not a choice (closed)

`press` (`AllDays.tsx:82-94`) picks days on `pointerdown`. At 390 px 91 percent of the pattern's box changes the chosen
days when touched, almost half of it empty card beside the mountain, and the card sits where thumbs scroll. A mouse picks
at once; a finger picks when it lifts without having travelled; handles are dragged only from the handle itself.

```ts
/** Reach of a handle: half of its 44 px. */
const REACH = 22;
const tap = useRef<{ x: number; y: number } | null>(null);

const handleAt = (event: PointerEvent<HTMLDivElement>): 0 | 1 | null => {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.bottom - event.clientY > REACH) return null;
  const at = (day: number) => rect.left + PAD + ((rect.width - 2 * PAD) * day) / last;
  const [first, second] = [buy, sell].map((day) => Math.abs(event.clientX - at(day)));
  return Math.min(first, second) > REACH ? null : first <= second ? 0 : 1;
};
const choose = (event: PointerEvent<HTMLDivElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  const day = dayAt(event.clientX);
  const height = (rect.bottom - event.clientY) / rect.height;
  // Beside the mountain there is only card.
  if (height > 1 - Math.abs((2 * day) / last - 1) + 0.04) return;
  const half = Math.min(day, last - day, Math.max(1, Math.round((height * last) / 2)));
  if (half >= 1) setPicked(2 * half >= last - 1 ? null : [day - half, day + half]);
};
const press = (event: PointerEvent<HTMLDivElement>) => {
  dragging.current = handleAt(event);
  if (dragging.current !== null) event.currentTarget.setPointerCapture(event.pointerId);
  else if (event.pointerType === 'mouse') choose(event);
  else tap.current = { x: event.clientX, y: event.clientY };
};
const release = (event: PointerEvent<HTMLDivElement>) => {
  const from = tap.current;
  tap.current = null;
  dragging.current = null;
  if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) < 8) choose(event);
};
// onPointerCancel: both refs back to null
```

A scroll can now only touch the two handles, 2,5 percent of the box. Pressing the peak returns to the whole period.

### 7.4 The headline takes the side that won (closed)

The card always counts for the wish, so a good choice reads as a failed regret. Count for the side that won the *asked*
question, in one function for card, list and picture:

```ts
/** How often the side that won the asked question won on the period's other days. */
export function oddsOf(ratio: number[], a: number, b: number): { won: 'a' | 'b'; right: number } {
  const right = rightOf100(ratio);
  return gapOf(a, b) < 0 ? { won: 'a', right: 100 - right } : { won: 'b', right };
}
```

| | App | Public page and picture | List |
|---|---|---|---|
| The wish won | Keşkeniz %59 Haklı | Keşkem %59 Haklı | Keşke %59 |
| Yours won | Seçiminiz %70 Haklı | Seçimim %70 Haklı | İyi Ki %70 |

`rightWords` in the list went by majority and could contradict its own row ("₺3.000 daha fazla", "İyi Ki %70").

The sentence, `X` = the side that won, `Y` = the other:

- "Bu dönemin bütün alış ve satış günlerini denedik: 100 denemeden 59 tanesinde X daha çok kazandırdı."
- 100: "Bu dönemin bütün alış ve satış günlerini denedik: hepsinde X daha çok kazandırdı."
- Below 50, add: "Başka günlerde çoğunlukla Y öndeydi." This is the most interesting case there is, the asked days were
  the exception, and today nothing says so.

### 7.5 Layout and reading (layout closed, its place while waiting open, 8)

- **Two columns only from `xl`** (`AllDays.tsx:124`). At 1024 the grid leaves the pattern 368 px wide in a 288 px box, and
  a mountain needs width. Below `xl` stack it with `aspect-[1.9] md:aspect-[2.3]`; from `xl`
  `grid-cols-[17rem_1fr]`, 328 px high.
- Phone order: headline, sentence, pattern, dates, reading. The legend goes under the dates on phones.
- **Dates**: label over value, so they never wrap. "Alış" 13 px muted, "24 Aralık 2025" 15 px medium; right-aligned on the
  selling side.
- Text buttons ("Bu Günlerle Karşılaştır", "Bütün Dönem") `min-h-11`; the first with `ArrowUp`, because it takes you up to
  the scene.
- Slider names in Title Case, "Alış Günü", "Satış Günü" (`:221`). Remove `aria-live` (`:149`): `aria-valuetext` already
  says the result, together it is read twice.
- **Hold its place while waiting.** The card appears with the answer and pushes the list down about 460 px at 1440 and
  570 at 390. From a link
  with `#gecmis` the reader lands on the list and is thrown off it. Render the empty box at its final height from the
  start: border, baseline and two handles, no shimmer.

---

## 8. Saving and sharing

### 8.1 Kaydet (open, 5)

Quiet button with `Bookmark`; when saved "Kaydedildi" with the bookmark filled. Both labels lie in one grid cell so the
width never changes. Pressing "Kaydedildi" scrolls to Keşkelerim; today it is disabled.

`saved` reads `data.scenarioId` (`ComparePage.tsx:154`). The endpoint only sends that when it saves, so the background
refresh of a reopened wish (written with `updatedAt: 0`, `:137`) takes it away: "Kaydedildi" turns into "Kaydet" a second
later, and after any refresh the same wish can be stored twice. The list below already holds the truth:

```ts
// lib/ask.ts, tested
/**
 * Whether a stored wish already answers this question. Its days are the trading
 * days the asked ones fell on, so they may differ by a weekend or a holiday.
 */
export function answersTo(
  question: Question,
  stored: Omit<Question, 'endDate'> & { endDate?: string | null; createdAt: string }
): boolean {
  const { endDate } = questionOf(stored, stored.createdAt);
  const late = daysBetween(question.startDate, stored.startDate);
  const early = daysBetween(endDate, question.endDate);
  return (
    baseSymbol(stored.symbolA) === baseSymbol(question.symbolA) &&
    baseSymbol(stored.symbolB) === baseSymbol(question.symbolB) &&
    stored.amount === question.amount &&
    stored.amountType === question.amountType &&
    late >= 0 &&
    late <= FRESH_DAYS &&
    early >= 0 &&
    early <= FRESH_DAYS
  );
}

// ComparePage: same query as the list's first page (export its PAGE), no extra request
const { data: rows } = useCompareHistory(0, PAGE, false);
const kept = rows?.content.find((wish) => answersTo(question, wish)) ?? opened;
```

`opened` is the last wish opened from the list while its question is still the one on screen (covers page 2 and later).
Saving no longer writes into the answer: `client.setQueryData(comparisonKey(question), saved)` (`:147`) goes, the
history's own refresh brings `kept`. That also stops the share picture from being painted again, and its download file
from being revoked, in the moment after saving (`ShareDialog.tsx:49-65`).

409 (500 wishes): the API's own sentence as a toast with the action "Keşkelerim".

### 8.2 The Paylaş sheet (open, 3)

Bottom sheet on phones (`rounded-t-3xl`, safe-area padding), dialog from `sm`. Picture 4:5, "Keşkenizi Paylaşın",
"Bağlantıyı açan, üye olmadan bütün hesabı görür." on phones too.

**Two buttons, not three**, and the filled one does what the preview shows:

| | Filled | Outline |
|---|---|---|
| Device can send files | **Gönder** (`Send`): picture, sentence and link in one go | **Bağlantıyı Kopyala** (`Link2`) |
| It cannot, most desktops | **Bağlantıyı Kopyala** | **Resmi İndir** (`Download`) |

The system's own sheet can save the picture, so there a third button is noise.

**The link must exist before the tap.** `copy()` waits for a request that reads both price histories again and only then
writes to the clipboard (`ShareDialog.tsx:72-76`). iPhone browsers allow the clipboard and the system sheet only straight after a tap;
after a network wait the first press is refused and the reader gets "Bağlantı kopyalanamadı". `send()` has the other
half: the first picture leaves without its link (`:89`). So the sheet saves the wish when it opens. Until then the link
button says "Bağlantı hazırlanıyor…", afterwards a quiet line says "Keşkelerim listenize eklendi." If saving fails the
picture still works and that button becomes "Tekrar Dene". Guard against saving twice (an effect runs twice in
development): keep the running promise in a ref and return it. I could not test on a device, so try this first on an
iPhone.

Send the sentence as `text`; most apps ignore `title`:
"Keşke 1 yıl önce ₺10.000 ile THYAO yerine ASELS alsaydım. ₺3.732 daha fazlam olurdu."

### 8.3 The picture, `share-picture.ts`

Good: 1080 × 1350, the screen's own painters, each word underlined in its land's colour. Change:

- **Date** in the foot: "Keşke Alsaydım, 24 Aralık 2026". "1 yıl önce" means nothing on a picture seen next month.
- Foot headline from `oddsOf`, so a good choice says "Seçimim %70 Haklı".
- Percentage from the full series; `:129` counts the 320 points it is drawn with.

---

## 9. States

### 9.1 The app page

| State | On screen |
|---|---|
| Waiting, first time | Sky, far mountains, low sun, "Fiyatlar getiriliyor…". No skeleton |
| Waiting, word changed | Old land and figure stay; figure, names and sums at 40 percent; then everything moves to the new answer |
| Failed (open, 2) | Old land stays as scenery, at full strength: a faded picture is the fog that was rejected. **Hidden**: figure, names, sums, "Bütün Sayılar", the mountain, "Paylaş", "Kaydet". The message stands in the figure's place |
| Failed: offline, timeout, 502 | `getApiErrorMessage`, outline **Tekrar Dene** (`RotateCw`) |
| Failed: "Sembol için veri bulunamadı: X" | "X için bu dönemde fiyat bulamadık." The word X gets `slot-error`. Outline **Başka Hisse Seçin** opens its picker, quiet "Tekrar Dene" beside it: the API says the same when the price source is down |
| Failed: "yeterli işlem verisi yok", "ortak işlem günü", "geçerli fiyat" | "Bu dönemde ikisinin ortak işlem günü yok." Outline **Dönemi Değiştir** opens the period picker. No retry, it cannot help |
| Same share twice | "İki farklı isim seçin." under the sentence; the answer is hidden like a failure, because it no longer belongs to the sentence |
| Near tie, under 1 percent | "Fark Etmezmiş", "₺120 daha fazlanız olurdu." or "İkisi de aynı yere çıktı." |
| Yours won | "₺1.664", "daha azınız olurdu.", "İyi ki GARAN almışsınız." |
| Day read | "₺2.142", "daha fazlanız olurdu, o gün satsaydınız."; names and sums follow |
| Reopened wish whose answer moved | Quiet line: "Kaydettiğiniz gün ₺67.625 idi." |
| 12 trading days or fewer | No mountain card |
| Amounts hidden in settings | This page plays with chosen sums and shows them; only portfolio amounts are left out (4, 6.5) |

Today after a failure `answer` is the last good one (`ComparePage.tsx:84`), so "THYAO ₺12.544, ASELS ₺16.276" stands
under a sentence about two other shares, and `actions` keeps a filled button that does nothing (`:187-193`). Give
`CompareScene` a `stale` flag (failed, or the draft cannot be asked) that hides those parts (`bare` on the chart, no `<dl>`, no drawer), and
render `AllDays` only without an error.

### 9.2 The public page

Right as built: same scene, `voice="me"`, no title above it, one filled "Kendi Keşkenizi Yazın", a header with logo and one
link.

- **A weak connection is not a deleted wish (open, 4).** Every error says "Bu keşke artık burada değil."
  (`SharedScenarioPage.tsx:63-70`) and `useSharedScenario` never retries. Split with `isRetryableError(error)`:
  - retryable: "Sayfa açılamadı.", the message, outline **Tekrar Dene**; query `retry` as in `useComparison`;
  - otherwise: "Bu keşke artık yok." and "Sahibi silmiş ya da bağlantı eksik kopyalanmış olabilir." instead of the raw
    "Senaryo bulunamadı"; the filled button stays.
- **The words work (the best next step).** They wear the underline that opens a picker in the app and do nothing here.
  The comparison endpoint needs no sign-in, so use the real `CompareSentence` with `useComparison`: a friend taps
  "ASELS", picks "altın", and the land walks to *their* answer. From then on the voice is "siz", the filled button is
  **Hesap Oluştur ve Kaydet** (`UserPlus`, `/register?next=/compare?…`) and a quiet **Paylaşılana Dön** (`Undo2`)
  leads back. "Kendi Keşkenizi Yazın" opens the first share's picker in place. Signed-in readers go to `/compare?…` with
  the same question. If it does not fit this round, take the underline off so nothing promises a tap.
- **Foot**: "24 Aralık 2026 tarihinde paylaşıldı." Drop the view count: it is the owner's business, and "2 kez
  görüntülendi" makes a friend feel watched.
- Name the buying day ("24 Aralık 2025 günü"): "1 yıl önce" was true on the day it was sent.

---

## 10. Keşkelerim: `WishList`

- **Phone rows wrap.** "24 Aralık 2023 ile 3 Ekim 2026 arası, ₺10.000" is about 285 px at 13 px in a 230 px column, so
  rows get uneven. Phone: title (16/600), "₺67.625 daha fazla" (15/500), then only `pastPeriodWords(...)` (13,
  `truncate`). Full note from `sm`.
- **Deleting the last row of page 2 leaves an empty list with no way back**: `page` stays 1, `totalPages` becomes 1, the
  pager hides. When data arrives and `page >= totalPages`, set `page` to `Math.max(0, totalPages - 1)`.
- **Removing the last favourite while "Favoriler" is on** leaves a filter over nothing. When `favoriteCount` is 0, go back
  to "Tümü".
- "Bağlantıyı Kopyala" becomes **Paylaş** and opens the sheet of 8.2 with that wish. One way to share.
- `MoreVertical` as in İzleme Listesi and Portföy, target 44 px.
- `rightWords` from `oddsOf` (7.4). Long names `truncate`, full name in `title`.
- Forty wishes: ten rows a page, as built.

---

## 11. Motion

| What | Trigger | Duration and curve | It says |
|---|---|---|---|
| Ridges rise, sun walks to today, figure runs with it | first answer | 1500 and 1700 ms, as built | the difference grew over time |
| Land morphs, figure counts | changed word, swap, reopened wish | 1100 ms ease-in-out, both (6.3) | same scene, another question |
| Sun stands over the day, facets turn | pointer, arrow keys | follows, as built | the light is where you look |
| Mountain weaves up from its base | 25 percent in view, once | 1100 ms, row by row, as built | short trades first, the long one last |
| Chosen window lights up | press, drag, arrow keys | at once | it is under the finger |
| Bütün Sayılar | press | 300 ms, `--ease-brand`, as built | |
| Share sheet | Paylaş | phone: 260 ms up; desktop: 180 ms fade and 8 px | |
| Kaydet, Kaydedildi | saved | bookmark fills in 200 ms, no width change | |

Reduced motion: every end state at once, the figure prints its final text. Nothing loops, nothing moves on scroll.

---

## 12. Accessibility

- `h1` sr-only "Karşılaştır", then `h2` of the mountain and of the list.
- Beside the `aria-hidden` figure one full sentence: "THYAO yerine ASELS: ₺3.732 daha fazlanız olurdu. THYAO ₺12.544,
  ASELS ₺16.276 ederdi." in a `role="status"` that changes with the answer, not while a day is read (the slider speaks
  then). Today a screen reader hears "₺3.732", then "daha fazlanız olurdu.", and never which pair.
- Words of the sentence announce their role: "Aldığınız: THYAO", "Keşke dediğiniz: ASELS".
- Colour is never alone: names at the lines, in the legend and beside the sums; gold and ink also differ in lightness in
  both themes.
- 44 px for words, swap, handles, row menus and text buttons. Closing a picker returns focus to its word.

---

## 13. Files, neighbours, tests, acceptance

**Change:** `DashboardLayout` (`--gutter`), `index.css` and `renderer.ts` (weave tokens), `weave.ts`, `Weave.tsx`,
`windows.ts` (`leadSteps`, `toneOf`, `oddsOf`), `AllDays`, `RidgeChart` (pointer), `CompareScene`, `SceneFigure`,
`CompareSentence`, `AllNumbers`, `ComparePage`, `ShareDialog`, `share-picture.ts`, `SharedScenarioPage`, `WishList`,
`ask.ts` (`answersTo`), `wish.ts` (`periodWords`, `rightWords`), `useSharedScenario`, `authStore.logout`.

**Delete when nothing imports them:** `compare/CompareResultView.tsx`, `compare/PairScene.tsx` (if the landing is done with
it), `leadScale`.

**Reuse, do not rebuild:** `SymbolPicker`, `SymbolRow`, `Segmented`, `Disclosure`, `ConfirmDialog`, `Percent`, `legPrice`,
`ErrorState` (list only; the scene has its own place for errors).

**Neighbours**

- İzleme Listesi holds shares people *wish* they had: its "Karşılaştır" should open `/compare?b=SYMBOL`
  (`WatchlistPage.tsx:349`). Hisse page (`StockDetailPage.tsx:378`): `?a=` if you hold it, else `?b=`. Then the sentence
  is true the moment it opens.
- "senaryo" is still said in Settings, Login and Register; this page now says "keşke".

**Not this round, needs the owner's yes:** a preview picture per link in chat apps (server change).

**Tests:** section 5; `leadSteps` and `toneOf` (flat pair gives only ±1; leads of 9, 11 and 51 percent are steps 1, 2 and 3;
not exactly 10, which binary fractions put on either side; swapping the shares flips every sign); `oddsOf` for both winners; `answersTo` (weekend start, other amount, other type,
chosen selling day); `periodWords` with and without a selling day.

**Accept when**

1. 360, 390, 768, 1024, 1280, 1440 in both themes: no overflow, no cut label, scene edge to edge below 768.
2. 390 × 844: sentence, figure, line, buttons, whole land and both sums above the tab bar.
3. A finger along the land from end to end: the sun never touches text and nothing changes height, also for GARAN → AKBNK.
4. The page scrolls with the thumb starting on the land and on the mountain, and nothing changes.
5. Printed sums and printed difference add up for 1, 3 and 5 years and for Adet.
6. `type=QUANTITY`, `amount=2.5`, a chosen selling day and an old `from=…&to=…` link survive a refresh.
7. Network off, change a word: no old name or sum under the new sentence, and the message says what to do. The same for a
   shared link.
8. Open a saved wish: "Kaydedildi" stays. Save, refresh, save: one row in the list.
9. Delete the last row of page 2, remove the last favourite: the list shows rows again.
10. No brown, peach or olive in the mountain in either theme, with and without a chosen window.
11. Copy and send on an iPhone, first press.

---

## 14. Stills

In `docs/redesign/`. Drawn with an earlier copy of the painter: exact colours and facets
come from the app, the app header is simplified. Layout, copy and the mountain's colours are the target.

| File | Shows |
|---|---|
| `compare-1-telefon-acik.webp` | 390, light, whole page |
| `compare-2-telefon-koyu.webp` | 390, dark, whole page |
| `compare-3-telefon-durumlar.webp` | waiting, answer, day read in light, day read in dark with Kaydedildi, "İyi ki", public page |
| `compare-4-1440-acik.webp` | 1440, light, whole page |
| `compare-5-1440-gun-okuma.webp` | 1440, a day being read |
| `compare-6-1440-koyu-secili.webp` | 1440, dark, days chosen on the mountain |
| `compare-7-paylasim-resmi.webp` | the picture that is sent |
