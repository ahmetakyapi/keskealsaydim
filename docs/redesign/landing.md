# Landing page: review and build spec

24 December 2026. Review only: nothing under `/home/user` was changed.

**What this is based on**

- Stills: `base/landing-1440-light-00…10.webp`, `base/landing-390-light-00…13.webp` (called "tile 05" and so on), the large hero stills `out/ana-acik.webp`, `ana-koyu.webp`, `tel-ana.webp`, and the newest hero stills `v3/landing-*.webp` and `v4/landing-*.webp` (19:07 to 19:16, with the new colours and rock faces).
- Source, last read at about 19:30. The scene files, the compare page and `lib/wish.ts` were changing while I read, so for those this spec names functions, not lines. The landing files had not changed since 18:57; their line numbers are from then. Build on the tree as you find it.
- Real figures from the page's own showcase answer. Every amount below is from 24 December 2026 and is an example; the page reads it live.
- Not done: no browser, no build, no test, no phone in hand. Heights called "calculated" are not measured.

**Sketches** (same folder, all start with `landing-`)

| File | Shows |
|---|---|
| `landing-0-page.webp` | The whole page in the new order, 1440 and 390 |
| `landing-1-hero.webp` | Hero at rest and with a day picked, 1440, 390, short phone, dark |
| `landing-2-race.webp` | Race at four moments, 1440 and 390 |
| `landing-3-wishes.webp` | Wish list, 1440, 390 light and dark |
| `landing-4-portfolio.webp` | Portfolio scene and the two rows |
| `landing-5-hesap.webp` | Receipt with the questions |
| `landing-6-closing.webp` | Closing scene, light, dark, phone |
| `landing-7-menu.webp` | Phone menu |

They show composition only. **Where a sketch and this text differ, the text wins.** Known differences:

- The small arrows beside the words are missing in the sketches. Keep them.
- The sketches let far mountains run past today. The tree now cuts all land at today, which is better.
- Sketch 1 shows a reading card. The tree now puts one figure beside each dot, which is better.
- Sketch 3 calls the last row "Fark etmezmiş". By the app's own 1% rule it is "₺491 daha az".
- Sketch 5 has plus signs; use the app's chevron. The logo is a plain square in all of them.

---

## 1. Verdict

The page has one very good idea and then repeats it until it stops meaning anything. The sentence that is also the form is excellent. The land made of real prices is something no other product has, and with the new colours it is beautiful. But there are eight landscapes with eight suns on one page, and the first of them does not say the answer to its own question.

| | Score | Why |
|---|---|---|
| Visual | 7 | Strong picture; the base stills still had the mud colours. The newest hero alone is an 8. |
| Hierarchy | 6 | The answer (how much more) is missing; after the race every section has the same loudness. |
| Originality | 7 | Hero and race are original; gallery, bento, question box and footer are stock. |
| Usability | 6 | Picking a pair sends you back through the whole race; signing up forgets your sentence. |
| Detail | 5 | One sentence is factually the wrong way round, one promises what the product cannot do, and the receipt's digits do not multiply out. |

**First read today:** the sentence, then the sun, then the mountain. The amount you missed is nowhere. **It should be:** sentence → `₺67.829` → the gold mountain that is that amount.

## 2. What is wrong today

Files are under `frontend/src` unless they start with `api/`.

| # | Severity | Where | What | Fix |
|---|---|---|---|---|
| 1 | high | `landing/WishHero.tsx:143–186`; `v4/landing-1440-light.webp` | The question is "what if I had bought the other one". The answer prints two end values with kuruş, twice (paragraph and end labels), and never the difference. | One line that finishes the sentence: "₺10.000 ile bugün **₺67.829** daha fazlanız olurdu." §6 |
| 2 | high | `landing/Receipt.tsx:17`; tile 08 | Says converting everything at today's rate makes past returns look **bigger**. It is the other way round: for the receipt right beside it, today's rate gives ₺28.909 instead of ₺50.906. The service's own comment (`api/compare/index.go:242`) says "understated". This is the section that exists to prove the maths. | New answer with the real counter-example. §9 |
| 3 | high | `compare/PairScene.tsx` (own `heightScale` per picture); tiles 05, 06 | A ₺386 difference is drawn as dramatically as ₺222.736. The picture lies about size, and size is the subject. | One list, one scale. §7 |
| 4 | high | `LandingPage.tsx:82–85`, `255–256` | The gallery sits after the race. Tapping a pair scrolls backwards through 3.6 screens of pinned race to reach the sentence. | The list moves directly under the hero. §3 |
| 5 | high | `landing/RaceSection.tsx` `draw()`; tile 01 | First frame: a 35 px sliver of land, five labels crammed under the text, about 1,400 px of empty sky. The date is in the far corner, away from the moving edge. | The edge stands still and the camera pulls back. §8 |
| 6 | high | hero, race, four pairs, portfolio, closing | Eight scenes, eight suns, no quiet section between them. The signature turns into wallpaper. | Four scenes with quiet ground between them. §3 |
| 7 | medium | `FeatureBento.tsx:46` against `api/alerts/index.go:290` | "hisse oraya ulaşınca bildirim kutunuza düşsün" promises a notice when the price arrives. Alerts are only checked when the user opens the alerts or notifications screen. | Say what happens. §10 |
| 8 | medium | `LandingPage.tsx:170` and `284`, `WishHero.tsx:187` | Two filled "Hesap Oluştur" buttons on the first screen and on the last. | The header button is outlined while one stands in the page. §5 |
| 9 | medium | `FeatureBento.tsx`; tile 07 | The stock three-card layout with demos in 13 to 15 px. The heading stays "Portföyünüz mü Altın mı?" (140) when Dolar is picked. The example portfolio is the race's first and second place, so it always wins. The hero's own result appears a third time in the share card. | One portfolio scene with an ordinary portfolio, two plain rows. §10 |
| 10 | medium | `Receipt.tsx`; tile 08 | Three equal title-and-paragraph blocks with a wide hole beside the receipt. The receipt lists numbers but not how they combine, and puts "En sert düşüş" inside the sum. Multiplying the printed digits misses the printed total (by ₺1,58 here, by up to ₺8,81 in a simulation). | Operators, lira price per share, questions that point at the receipt. §9 |
| 11 | medium | `FaqAccordion.tsx`, `LandingPage.tsx:36–53`; tile 09 | Boxed accordion. Three of the four answers are said elsewhere on the page. | Questions move beside the receipt; one is dropped. §9 |
| 12 | medium | `LandingPage.tsx:275–293`; tiles 09, 10 | Centred slogan and a button over hills that belong to nobody. The sky starts with a hard line. | The visitor's own wish, cut at today. §11 |
| 13 | medium | `api/compare/index.go:364` | If a share was not listed yet, the answer starts at the first common day. The hero still says "3 yıl önce". | A line that says so. §6 |
| 14 | medium | `useDemoComparison` (`placeholderData`) | After changing a word the new sentence stands over the old answer until the new one arrives, with no sign. | Dim the old answer. §6 |
| 15 | medium | `WishHero.tsx:188`, `RegisterPage.tsx:97` and `249`, `LoginPage.tsx:158` | Signing up drops the sentence the visitor just wrote. | Carry it in `next`. §6 |
| 16 | medium | `LandingPage.tsx:188–242` | Phone menu: small grey list, no focus trap, no Escape, page scrolls behind it. | Full-screen menu. §5 |
| 17 | low | `WishHero.tsx:143–186` | Counting numbers inside `role="status"` rewrite a live region on every frame. | Final sentence once, for screen readers. §6 |
| 18 | low | `RidgeChart` first date tick; `v4/landing-1440-light.webp` | The first date stands at 24 px, all text at 48 px. | §13 |
| 19 | low | `RidgeChart` renders `children` last | Tab reaches the chart before the words of the sentence. | Children first in the DOM. §13 |
| 20 | low | `RaceSection.tsx:45–47` | While loading: 3.6 blank screens. On error the section vanishes but the "Beş Yol" link stays and leads nowhere. | §8, §5 |
| 21 | low | `SectionHeading`, `RollText`, `ScrollProgress` | Every title turns in word by word, every link rolls, a progress bar runs on top. Motion that explains nothing. | Removed. §14 |
| 22 | low | footer, `LandingPage.tsx:296–370` | Four columns that repeat the menu; "Kayıt Ol" here, "Hesap Oluştur" everywhere else. | One row. §12 |

**Keep:** the sentence whose words are the inputs; land from real prices; gold behind ink; the sun's first walk; the race as an idea; the torn receipt; real figures only; the calm header that hides while reading down.

## 3. The page as one story

Big, quiet, big, quiet, medium, big. Six sections instead of eight, four scenes instead of eight.

| # | id | Loudness | Question it answers | Its one thing | 1440 | 390 |
|---|---|---|---|---|---|---|
| 1 | `demo` | big | What if I had bought the other one? | A sentence that finishes itself with one number | 100svh | 100svh |
| 2 | `keskeler` | quiet, no sky | Is mine a big one? | Every wish in its true size | ~1,120 px | ~1,010 px |
| 3 | `yaris` | big, pinned | Does the answer depend on the day? | The light changes hands | 320vh | 280vh |
| 4 | `hesap` (and `sss` on the questions) | quiet | Can I trust the number? | A receipt that answers questions | ~790 px | ~1,100 px |
| 5 | `portfoy` | medium, one framed scene | And what I own? | The same sentence, about your portfolio | ~1,140 px | ~1,150 px |
| 6 | none | big | What now? | The land ends, the page is empty after it | 800 px | 720 px |
| | footer | | | one row | ~110 px | ~200 px |

**Why this order.** The list acts on the hero, so it sits right under it and one tap is one screen away. Proof comes before the offer. The portfolio uses the same instruments as the race and leads into the last scene.

**What feels like a template today:** the pair gallery (equal pictures in a grid), the feature bento, the three text blocks beside the receipt, the boxed questions, the centred closing, the footer. **What does not:** the hero, the race, the receipt.

**What is not needed:** the bento as a section, a separate questions section, the advice question, the four footer columns, half of the scenes.

Length: today 9,174 px at 1440 (10.2 screens) and 10,212 px at 390 (12.1 screens), measured from the stills. This plan: about 7,750 px (8.6) and 7,400 px (8.8), calculated.

## 4. Rules for the whole page

**Container** `mx-auto w-full max-w-[90rem] px-4 sm:px-8 lg:px-12`, unchanged.

**Vertical space** Quiet sections `pt-20 sm:pt-28 lg:pt-32`. Bottom `pb-12 sm:pb-16` when a soft-sky scene follows, otherwise `pb-20 sm:pb-28 lg:pb-32`. No rules or borders between sections.

**Type** Nothing below 13 px.

| Use | Class | 390 → 1440 |
|---|---|---|
| Hero sentence | `.wish`, new size `clamp(2.375rem, min(6vw, 11svh), 6.5rem)` (only this hero uses the class) | 38 → 86 |
| Titles over a scene (race, closing) | `display text-[clamp(2.5rem,6vw,5.5rem)]` | 40 → 86 |
| Titles on quiet ground | `display text-[clamp(2.5rem,4.5vw,4rem)]` | 40 → 64 |
| Portfolio sentence | `font-semibold tracking-[-0.036em] leading-[1.12] text-[clamp(2.125rem,4vw,3.5rem)]` | 34 → 56 |
| The answer in the hero | `SceneFigure`, `--most: clamp(2.125rem, min(3.6vw, 6.2svh), 3.5rem)` | 34 → 52 |
| Text under a title | `text-base sm:text-lg text-muted-foreground` | 16 → 18 |

**Words** Every result is read from `lib/wish.ts` (`verdictOf`, `gapWords`), so the landing, the compare page and a shared link never disagree. Two small additions there:

1. The difference is the difference of the two **rounded** values. Today `Math.round(b - a)` prints ₺41.449 while the labels read ₺65.794 and ₺24.346, which is ₺41.448. On a page that says "the maths is open" that one lira is seen.
2. `verdictOf(…, { thatDay: true, dated: true })` leaves out ", o gün satsaydınız" where the sentence already names the day, as the landing does.

**Colour** Words are always ink (`text-foreground`); a share's colour is only its underline, its dot and its land. Gold as text on the light sky measures 2.4:1, so never use it for words. Gold is the wish, ink land is yours, blue is the main button and focus. Green and red do not appear on this page: "more than" and "less than" are said in words.

**One filled button per screen.** All "Hesap Oluştur" links on the page use one builder (§6), so the sentence is never lost.

**Sun rule** The sun stands over the day you are looking at: at rest over today, in the race over the moving present, in the closing beyond today. It rides on the land like a ball and does not touch it (§13). In the newest hero it is at today's place but its edge floats about 160 px above the land, so it reads as decoration.

**Soft sky** Full-bleed scenes that start inside the page (race, closing, portfolio below `lg`) begin in the page's ground colour and reach their own sky at 20% of their height. This is a colour ramp drawn before the sun, not mist: no blur, no veil over the land. It removes the hard line in tile 09. The hero and the framed portfolio scene do not have it.

**Copy** Titles, buttons, menu in Title Case; the page's spoken sentences ("Portföyümün yerine altın alsaydım.") in sentence case with a full stop. A share's name never takes a suffix. No advice tone.

**Not relevant here:** hidden values and empty accounts. Nothing on this page belongs to an account; a signed-in visitor sees the same page with other button texts.

## 5. Header and phone menu

`LandingPage.tsx` header, new `landing/PhoneMenu.tsx`. Sketches 0 and 7.

**From `lg`** `h-16`, `grid grid-cols-[1fr_auto_1fr] items-center`, so the links are truly centred. Left logo (on `/` it scrolls to the top). Middle four links, `gap-7 text-sm text-muted-foreground hover:text-foreground`, hover uses the existing `.link-draw`:

- Keşkeler → `#keskeler`
- Beş Yol → `#yaris`
- Nasıl Hesaplanır → `#hesap`
- Portföy → `#portfoy`

"Deneyin" goes (it points at the screen you are on), "Sorular" goes (it is in `hesap`). If the showcase failed, leave out Keşkeler, Beş Yol and any other link whose section is not on the page.

Right: theme button, `Giriş Yap` (ghost), `Hesap Oluştur` (signed in: `Panele Git`, text only).

**The button's two states** Put `data-main-cta` on the hero's and the closing's button. While one of them is on screen (one `IntersectionObserver`) the header button is `variant="outline"` with `bg-background`; otherwise it is filled. Both states carry a 1 px border (`border border-transparent` on the filled one) so nothing moves. Colour change 200 ms.

**Below `lg`** Logo left; right a 44 × 44 menu button (`Menu`, 20 px). The header's `Hesap Oluştur` (`h-10 px-4 text-sm`) is `invisible opacity-0` while a page button is on screen and fades in over 200 ms when it is not. Below 360 px it stays hidden. Theme button from `sm` up, otherwise in the menu.

**Menu** Radix dialog (primitives in `ui/dialog.tsx`) with its own full-screen content: `fixed inset-0 z-50 flex flex-col bg-background px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]`.

- Top bar `h-16`: logo, and a 44 × 44 close button exactly where the menu button was.
- Four links from 40 px below the bar, `display-sm text-3xl py-[0.6875rem]` (32 px on a 60 px rhythm).
- At the bottom (`mt-auto`): `Segmented` label "Tema", Açık / Koyu / Sistem, `fill`, touch size (buttons `h-11`); 28 px below it `Hesap Oluştur` (`h-12 px-6 text-base`, filled) and `Giriş Yap` (`h-12`, ghost).
- `DialogTitle` "Menü", `sr-only`.
- Opens with a 160 ms fade, closes in 120 ms. No sliding rows.
- Opening calls `getLenis()?.stop()`, closing `start()`. Escape closes. Choosing a link closes, scrolls and moves focus to that section (`tabIndex={-1}`). Reaching `lg` closes it.

**Delete** `ScrollProgress` from the header, `RollText`.

## 6. Hero (`demo`)

`landing/WishHero.tsx`, `RidgeChart`, `SceneFigure`. Sketch 1.

### Layout

| | 390 × 844 | 768 × 1024 | 1440 × 900 |
|---|---|---|---|
| Top of the sentence | header + 40 px | header + 48 px | header + 48 px |
| Sentence | 38 px, 3 lines | 46 px, 2 lines | 86 px, 2 lines |
| Answer | 17 px line, then 34 px figure | 21 px line, then 34 px figure | one line, 21 px and 52 px |
| Gap sentence → answer → button | 20, 24 px | 24, 28 px | 24, 28 px |
| Plot | `{ today: .7, top: .4, floor: .17 }` | `{ today: .8, top: .46, floor: .16 }` | same |

Three groups that never break inside, so a line always ends at a sensible word. Drop `max-w-[15ch]` and `17ch`. Today "yerine" stands alone at the start of the second line.

```tsx
<h1 className="wish">
  <span className="inline-block">Keşke <Slot>{years} yıl önce</Slot></span>{' '}
  <span className="inline-block"><Slot tone="a">{spokenName(symbolA)}</Slot> yerine</span>{' '}
  <span className="inline-block"><Slot tone="b">{spokenName(symbolB)}</Slot> alsaydım.</span>
</h1>
```

- `spokenName` in the sentence ("altın", "dolar"), `assetName` beside the dots, `wished` on the second picker: all as on the compare page. Today the hero would say "USD/TRY alsaydım".
- Keep the small arrow in every slot: the gold underline alone is 2.4:1 on the light sky, the arrow is what marks the word as a control.
- Offer 1, 3 and 5 years. `PERIODS` in `lib/wish.ts` has no 2 years, so a "2 yıl önce" carried to the compare page would turn into "24 Aralık 2024 günü".

### The answer

On the compare page the figure stands alone above its line. Here the sentence above is already 86 px and has no amount in it, so the answer is one line that finishes it.

```tsx
const rest = verdictOf(endA, endB, spokenName(symbolA));
const said = reading ? verdictOf(a, b, spokenName(symbolA), { thatDay: true, dated: true }) : rest;
const same = !said.figure.startsWith('₺'); // the compare page tests it the same way

<p className="figure-room mt-5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[1.0625rem] sm:mt-6 sm:text-xl">
  <span className="max-lg:basis-full">
    <SentenceSlot label="Tutar" …>₺10.000</SentenceSlot> ile {reading ? `${formatLongDate(dates[day])} günü` : 'bugün'}
  </span>
  <SceneFigure ref={figure} value={Math.abs(b - a)} words={same ? 'fark etmezmiş,' : undefined}
    from={0} reading={reading} className="[--most:clamp(2.125rem,min(3.6vw,6.2svh),3.5rem)]" />
  <span>{said.line}</span>
  {rest.relief && <span className={cn('max-lg:basis-full', reading && 'invisible')}>{rest.relief}</span>}
</p>
```

| Case | Text |
|---|---|
| The other did better | ₺10.000 ⌄ ile bugün **₺67.829** daha fazlanız olurdu. |
| Yours did better | ₺10.000 ⌄ ile bugün **₺5.120** daha azınız olurdu. İyi ki THYAO almışsınız. |
| Under 1% apart | ₺10.000 ⌄ ile bugün **fark etmezmiş,** ₺276 daha fazlanız olurdu. |
| Exactly the same | ₺10.000 ⌄ ile bugün **fark etmezmiş.** İkisi de aynı yere çıktı. |
| A day is being read | ₺10.000 ⌄ ile 11 Haziran 2025 günü **₺21.394** daha fazlanız olurdu. |

- Calculated with the real font files: one line from 1024 up in every case; two lines below it. The date fits the first line from 320 px, seven-digit figures the second from 360 px.
- **The text never changes height under a moving finger.** Reserve below `lg`: `4.25rem` (from `sm` `4.75rem`); `6rem` (`6.5rem`) when the resting answer has the "İyi ki" line; on phones also `6rem` when it says "fark etmezmiş".
- `RidgeChart`: `onRead={setDay}`, and `onWalk` feeds `figure.current.show(…)` as the compare page does. Show `Math.max(0, gap × sign of the result)`, not the absolute value: a losing stretch must not count as a gain while the line says "daha fazlanız".
- If `startDate` is more than 30 days after the asked day, add under the answer, 15 px muted: "İki hissenin ilk ortak günü 14 Mart 2025; hesap oradan başlıyor."
- The end values stand only beside their dots, in whole lira.

### Button

`h-12 px-7 text-base`, no arrow icon, `data-main-cta`.

- Signed out: **Hesap Oluştur** → `signUpHref`
- Signed in: **Ayrıntısını Gör** → `compareHref`

```ts
// lib/wish.ts
compareHref = `/compare?${new URLSearchParams({ a, b, from: periodStart(years * 12), amount: String(amount) })}`;
signUpHref = `/register?next=${encodeURIComponent(compareHref)}`;
```

`ComparePage` reads `a, b, from, amount` and asks by itself. `RegisterPage` must do what `LoginPage` does: `navigate(safeNextPath(searchParams.get('next')))`. The links between the two pages keep `next`.

### Chart

- The sun rides on the land (§13); drop the fixed `sun` here.
- Calmer far mountains, `calm={0.7}` (§13), so nothing neutral competes with the gold peak or reaches the button. In the newest still the far ridge passes about 30 px under it.

### States

| State | What shows |
|---|---|
| First load | Sentence, sky, far mountains. In the answer's place "Fiyatlar getiriliyor…", as on the compare page, but only after 400 ms so a fast answer does not flash it. Button works. |
| New answer on its way (`isPlaceholderData`) | Answer and end labels at 35% opacity over 300 ms, `aria-busy`, as on the compare page. The land stays, then morphs. |
| Error | Answer line empty; `ErrorState` compact as today with its retry button. The sentence stays usable. Drop today's second error text (149). |
| Same share twice | Cannot happen, the picker leaves it out. |
| Long names (`BIST 100`, five-letter tickers) | The group moves to the next line as a whole; three lines on desktop are fine. |
| Short screens (657, 664 px) | Sizes follow `svh`; calculated, the button ends at about 436 px at 1366 × 657. |

Screen readers get one `sr-only role="status"` with the finished sentence and both end values, set when an answer arrives, not while numbers move and not while a day is read. The slider's `aria-valuetext` adds the difference.

## 7. Wish list (`keskeler`)

New `landing/WishSizes.tsx` (the compare page already has a `WishList`), replaces `PopularComparisons`. Uses `LandStrip`, which is made for this: gold above the level is what the wish would have brought, a quiet dip below is what it would have cost, rows that share one scale compare by eye. Sketch 3.

**Title** Her Keşke Aynı Boyda Değil
**Text** Çizgi aldığınız, dağ kaçırdığınız. Hepsi ₺10.000 ile ve aynı ölçekte; birine dokunun, yukarıda açılsın.

No cards, no sky, no sun, no arrows. The largest wish is a mountain and the smallest is a line, because that is the truth: today's largest is 808 times the smallest.

### Data

`useShowcase().pairs` without the hero's starting pair (THYAO, ASELS), so usually five rows, sorted by today's difference, largest first.

```ts
gap     = valuesB[i] - valuesA[i]
longest = max(years)                                                // 5
lead    = Math.round((gap.length - 1) * (longest - years) / years)  // zeros before the purchase
values  = [...Array(lead).fill(0), ...gap]
from    = lead / (values.length - 1)                                // a 3-year wish starts at 40%
perLira = PEAK / max over all rows of |gap|                         // PEAK 160 | 220 | 300 px
height  = (max(0, …gap) - min(0, …gap)) * perLira + 12              // 12 = the strip's own padding
```

`<LandStrip values level={0} from extent={{ min, max }} surface="--background" delay={index * 90} style={{ height }} />`. `delay` is a new prop, added to `laidAt`.

### Layout

| | below 640 | 640 to 1279 | from 1280 |
|---|---|---|---|
| `PEAK` | 160 px | 220 px | 300 px |
| Arrangement | title left, figure right, strip under both at full width | same | title over the strip's empty start, figure in its own column at the right |
| Title | 17 px | 21 px | 24 px, at most 40% of the strip |
| Figure (first row / others) | 26 / 19 px | 32 / 26 px | 40 / 28 px |
| "5 yıl önce", "daha fazla" | 13 px | 15 px | 15 px |
| Between rows | 16 px | 16 px | 16 px |

From 1280 a row is `grid grid-cols-[minmax(0,1fr)_15.5rem] gap-x-14`, figure column `self-end text-right`, minimum height 96 px. The strip slides up under the title only as far as its own land allows, so text and gold never touch even if the title wraps:

```ts
marginTop = -clamp(0, 56, height - highestGapWithin(first 40%) * perLira - 20)
```

Calculated row heights at 1440: 312, 96, 96, 96, 96. At 768: 290, 124, 128, 83, 76. At 390: 230, 109, 112, 80, 74.

### Row text

`gapWords` joins the two parts; split it into `gapParts(gap, size) → { figure, note }` and let `gapWords` use that.

| Case | Figure | Under it |
|---|---|---|
| Better | ₺223.077 | daha fazla |
| Under 1% apart | Fark etmezmiş | ₺276 daha fazla |
| Worse | ₺491 | daha az |

Title "Ereğli yerine Tüpraş" (`nameA`, `nameB` as the gallery does today), under it "5 yıl önce".

### Behaviour

- The whole row is one button. Hover: `bg-accent`, 16 px wider on each side, `rounded-2xl`. Focus ring 2 px.
- Tap: write the pair, its years **and ₺10.000** into the hero (today `loadDemo` keeps the visitor's amount, so the figure above would not match the row), glide up one screen, focus the hero without scrolling again. The hero's status line then announces the result.
- Name for screen readers: "Ereğli yerine Tüpraş, 5 yıl önce, ₺223.077 daha fazla. Yukarıdaki cümlede aç".
- Strips lay themselves down once when first seen (the part does this, 900 ms, still under reduced motion).

### States

Loading: title and five quiet rows, heights 312 / 96 (230 / 90 on phones), a 1 px line at the bottom of each, no grey boxes. Error or fewer than two rows: the section and its link are absent. Long names: the title wraps to two lines, the figure stays on the first. If every wish lost, the scale still works because it uses the absolute largest.

## 8. The race (`yaris`): the light changes hands

`landing/RaceSection.tsx`, scene work in §13. Sketch 2. **This is the page's one unforgettable thing.**

**Title** Aynı Parayla Beş Yol
**Text** 5 yıl önce ₺10.000 ile yola çıktık. Işık kimin üstündeyse o önde.

**The idea.** "Keşke" depends on the day you ask. In these five years the lead changed six times. So scrolling is time, and at every moment the one path you would wish for stands in gold light under the sun, the others stay neutral. When another path overtakes, the light goes over to it. The tree already colours the leader gold; what is missing is the sun over it, the record of who led and for how long, and a present that is always in view.

**The camera pulls back.** Today the edge crawls in from the left and most of the scroll shows empty sky. Instead the edge ("now") stands still at 80% of the width and five years of land slide and shrink in from it. In November 2022 the leader fills the picture, 414 px high. By today that same land is 65 px high near the left edge (calculated at 1440 × 900). That is the lesson, and a chart with a fixed axis cannot tell it.

### Layout

Section `relative h-[280vh] sm:h-[320vh]`; inside `sticky top-0 h-svh min-h-[36rem] overflow-hidden`. The scene fills it down to a foot of 144 px (from 640: 148 px).

| | 390 | 768 | 1440 |
|---|---|---|---|
| Edge `RIGHT` | .62 | .74 | .80 |
| Title top | 80 px | 80 px | 96 px |
| Label step | 42 px | 52 px | 52 px |
| Label name / value | 13 / 15 px | 15 / 18 px | 15 / 18 px |

### Numbers

`H` is the scene's height, `r` the sun's radius, `amount` the starting money.

```ts
t      = .06 + .94 * min(1, progress / .86)       // the last 14% of the scroll rests on the result
FLOOR  = .05
TOP    = clamp(.30, (H - headingBottom + 24) / H, .60)      // from 1024
         clamp(.30, (H - headingBottom - 4 * r) / H, .50)   // below: the sun stays under the text
peak   = max(3 * amount, highest value of anyone up to t)
heightOf(v) = FLOOR + v / finalPeak * (TOP - FLOOR)          // built once, never per frame
zoom   = { x: RIGHT / t, y: finalPeak / peak, floor: FLOOR }
sun    = [RIGHT, skylineAt(visible land, RIGHT, 1.9 * r)]
glow   = clamp01((first - second) / (first * .08))           // as today; 0 at the moment of overtaking
```

With today's data the camera runs from 13.3 × 11.5 to 0.8 × 1.

### What is drawn

1. **Land.** Five ridges, tallest at the end farthest back, as today. Leader `tone: 'b'` with `glow`; the rest neutral.
2. **Dots** at the edge, the leader's gold.
3. **Labels** right of the edge, in order from the leader down: the leader's stays at its dot, the others follow at least one step below, and the group moves up if it would pass 28 px above the ground (`stackDown`). Leader: name and value semibold ink. Others: name muted. No chips, there is only sky behind them.
4. **The strip of light**, new: 28 px high, directly under the land, full width up to the edge. One cell per leader, 2 px apart. The current cell is gold, past cells neutral. Text 13 px, 8 px from the left: "Türk Hava Yolları, 30 ay" if the run is three months or longer and the text fits, the name alone from one month, otherwise nothing. Cells move by `translateX` and `scaleX`; the texts are separate elements so they never stretch.
5. **Time**, under the strip: years at each 1 January, 13 px muted, hidden when closer than 48 px to the present. At the edge the present, 15 px semibold: "Temmuz 2023", at the end "Bugün".
6. **The last line**, 26 px (phone 18 px, two lines), appears once when t reaches 1: **"NVIDIA, Mayıs 2023’te sonuncuydu. Bugün birinci."** Found in the data: the last time today's winner was last, ignoring the first three samples. If it never was: "En uzun süre önde kalan: Türk Hava Yolları, 36 ay."

Colours: gold cell `--land-b-lit`, neutral `--front-lit`, text on gold a new token `--on-land-b: 28 60% 9%` for both themes (11.8:1 light, 11.7:1 dark; `text-foreground` would be 1.3:1 in dark).

Delete: the date in the corner, the button "Kendi Hisselerinizle Deneyin" (the list above does that better), `SplitText` in the title, the spread sentence.

### Performance

Build the five ridges once per data and size. Today `draw()` builds all five on every frame. Per frame only the view, the glow and about 25 transforms change. No React, no layout.

### States

Loading: title and sky at 100svh. Switch to the pinned height only if the data arrives while the section is still below the screen, otherwise show the final frame. Two to five paths work; fewer than two, or an error: absent, with its link. Reduced motion: not pinned, 100svh, final frame with strip and last line. Screen readers: the existing table plus one list "Önde Olanlar" with name, first and last month.

## 9. Receipt and questions (`hesap`, `sss`)

New `landing/OpenSums.tsx`, replaces `Receipt` and `FaqAccordion`. Sketch 5.

**Title** Hesap Ortada
**Text** Gerçek bir alış, satır satır. Bir soru seçin, fişteki yeri işaretlensin. (Below `lg` only the first sentence, the receipt is out of view there.)

The idea: a question is not a paragraph, it is a place on the receipt.

### Layout

| | 390 | 768 | 1440 |
|---|---|---|---|
| Order | title, receipt, questions | same | questions left, receipt right |
| Receipt | full width, padding 20 px | at most 464 px | 464 px, `sticky top-28` |
| Questions | 18 px, rows 60 px | 21 px, rows 66 px | same, at most 640 px |

From `lg`: `grid grid-cols-[minmax(0,40rem)_29rem] justify-between gap-x-16` (at 1024 the receipt is 26rem).

### Receipt

Same query as today (THYAO, NVDA, 3 years, ₺10.000). Keep the paper: `.receipt bg-surface-overlay`, torn edge.

```
₺10.000 NVIDIA
26 Aralık 2023 alışı
- - - - - - - - - - - - - - - - - - -
    Yatırılan               ₺10.000,00
÷   O gün bir hisse          ₺1.437,95
                       $49,06 × ₺29,31
=   Alınan adet                 6,9543
×   Bugün bir hisse          ₺7.319,85
                      $141,83 × ₺51,61
- - - - - - - - - - - - - - - - - - -
=   Bugün eder              ₺50.905,99
```

- Values: `leg.startPrice` and `leg.endPrice` are already lira per share; the small line is `legPrice(...)` × rate. Total 40 px (36 on phones) on the same baseline as its label. Operators 18 px muted in a 22 px column, `aria-hidden`, with words for screen readers ("bölü", "eşittir", "çarpı").
- Printing the lira price as its own step makes the sum hold for someone with a calculator: at most ₺0,43 off in a simulation of 200,000 purchases, against ₺8,81 for today's lines.
- "En sert düşüş" and the trading-day count leave the receipt; they are not part of the sum.

### Questions

A plain ruled list (`border-t border-border`, last also `border-b`), no box. Use the new `ui/disclosure.tsx`: give it `open` and `onOpenChange`, so one question is open at a time (the first at the start), and a class for its row (size above, no side padding). The open question underlines its place on the receipt: 2 px ink line, drawn from the left in 240 ms.

| Question | Answer | Marks |
|---|---|---|
| Kur Nasıl Hesaplanıyor? | Her günün dolar fiyatı o günün kuruyla liraya çevrilir. Hepsini bugünkü kurla çevirseydik bu fişte ₺50.906 yerine ₺28.909 yazardı. | both rates |
| Temettü ve Bölünme Dahil mi? | Evet. Eski fiyatlar, sonraki bölünme ve temettülere göre düzeltilir; o günkü ekran fiyatından düşük olmaları bundandır. | $49,06 |
| Fiyatlar Nereden Geliyor? | The first answer of today's list (`LandingPage.tsx:39`), unchanged. | both dollar prices |
| Hesap Açmadan Kullanabilir miyim? | Evet, bu sayfadaki her şeyi ve size gönderilen bağlantıları. Kendi karşılaştırmalarınızı kaydetmek, portföy tutmak ve alarm kurmak için hesap gerekir. | nothing |

The two amounts in the first answer are `leg.endValue` and `leg.endValue * leg.startRate / leg.endRate`. Until the data is there, show only the first sentence. "Yatırım Tavsiyesi Veriyor musunuz?" is dropped, the footer says it.

### Motion and states

The receipt prints once when a third of it is visible: each line fades in from 6 px above, 220 ms, 110 ms apart, the total last. No counting. Loading: the paper with its title line and five hairlines. Error: no receipt, the questions stay and run in one column without marks.

## 10. Your portfolio (`portfoy`)

New `landing/PortfolioSection.tsx`, replaces `FeatureBento`. Sketch 4.

### The scene

The heading is again a sentence with one word to change: **Portföyümün yerine [altın ⌄] alsaydım.**

- Choices by symbol: `GC=F`, `USDTRY=X`, `XU100.IS`. The word in the sentence is `spokenName` ("altın", "dolar", "BIST 100"), the list shows `assetName` ("Altın", "Dolar", "BIST 100"). Same `SentenceSlot tone="b"` and `Choices` as the hero (move `Choices` to `components/wish/Choices.tsx` and let it take strings too).
- Answer in the hero's form: "Bugün **₺102.509** daha fazlanız olurdu." from `verdictOf(mine, other, 'bunları')`, so a loss ends in "İyi ki bunları almışsınız." Today: altın +₺102.509, BIST 100 +₺27.181, dolar +₺321, which reads "Bugün **fark etmezmiş,** ₺321 daha fazlanız olurdu."
- Under it, muted: "Yatırımlarınızı ekleyin, bu hesabı her gün sizin için yapalım."
- `RidgeChart`: `a` = portfolio, `b` = the alternative with the same money, names "Portföy" and `assetName`, `far={useFarSeries(picked)}`, `onRead` and `onWalk` drive the answer as in the hero.

**An ordinary portfolio.** Today's example is Türk Hava Yolları and NVIDIA, the two winners of the race above it. Use both sides of the showcase pair Şişecam / Sabancı Holding instead: the visitor has just seen it in the list, it covers the same five years, and it is worth ₺90.140 today. Sum the two series with `sampleAt` onto the race's dates. If the pair is missing, take another five-year pair; if there is none, leave the scene out and keep the two rows under the title "Aldıklarınız İçin de Aynı Soru".

| | below `lg` | from `lg` |
|---|---|---|
| Frame | full width, soft sky | container width, `rounded-[2rem] border border-border overflow-hidden` |
| Height | 620 px | 600 px |
| Padding | page margin, 40 px from the top | 40 px |
| Plot | `{ today: .66, top: .42, floor: .14 }` | `{ today: .78, top: .5, floor: .15 }` |
| Figure `--most` | 1.875rem, on its own line | 2.25rem, one line |
| Example text, 13 px muted | under the chart: "Örnek: ₺10.000 Şişecam, ₺10.000 Sabancı Holding", first date tick "5 yıl önce" | in the date strip instead of the first date: "Örnek portföy: 5 yıl önce ₺10.000 Şişecam, ₺10.000 Sabancı Holding" |

### Two rows

Under the scene (56 px, phone 40 px), ruled, no boxes. Two things the visitor would say:

| Title (32 px, phone 21 px) | Text (16 px, muted) | Right (phone: under the text) |
|---|---|---|
| THYAO ₺370 oldu mu? | Hedefi siz koyun; Alarmlar’ı her açtığınızda fiyata bakıp söyleyelim. | `TargetChart`, 420 px wide, 96 px high, "₺370" at the target line and "₺341" at the last price in a 56 px gutter |
| Bu keşkeyi arkadaşıma gönder. | Sonuç bir bağlantı olur; açan kişi hesap açmadan görür. | the visitor's own words, "THYAO yerine ASELS, 3 yıl önce" (17 px semibold), under it `window.location.host` (13 px muted); on phones in a `rounded-2xl bg-accent px-4 py-3` bubble |

Each row `py-10 lg:grid-cols-[minmax(0,1fr)_26.25rem] gap-x-16 items-center`. Target price as today (`targetAbove`). The target line becomes neutral, because blue means "main button" and focus; this is the shared `TargetChart`, so follow the alerts spec if it decides otherwise. If alerts are later checked on every app start, change "Alarmlar’ı her açtığınızda" to "uygulamayı her açtığınızda".

States: loading, frame with sky and the sentence, answer line empty. Showcase error: rows only. Quote missing: the first row without its chart and with the title "Aklınızdaki fiyat geldi mi?".

## 11. Closing

New `landing/ClosingScene.tsx`. Sketch 6.

**Title** Geçmiş Burada Bitiyor
**Text** Bundan sonrası henüz çizilmedi. Aldıklarınızı ekleyin, birlikte görelim.
**Button** Hesap Oluştur → `signUpHref` / Panele Git → `/dashboard`

The visitor's own current wish once more (same cached query, no request), but the land stops in the middle of the screen and there is nothing after it. The sun stands over the empty part. It says honestly what the product knows and does not know, and only this product can say it.

| | below `lg` | from `lg` |
|---|---|---|
| Height | 720 px | 800 px |
| Plot | `{ today: .60, top: .46, floor: .20 }` | `{ today: .52, top: .56, floor: .20 }` |
| Sun | `[.81, .40]` | `[.78, .58]` |
| Title | 80 px from the top, 40 px | 112 px from the top, up to 88 px |
| Text and button | under the title, 17 px | right of today: `left: calc(52% + 3rem)`, 64 px above the date strip, 21 px, at most 26rem |

`RidgeScene` with `farLands(...)` and `dataLands(...)` from `scene/lands.ts`, soft sky. Date strip as in the hero with "{years} yıl önce" and "Bugün". No figures: the hero has said them. Land and sun rise once when seen (1.5 s, the scene's own). While loading or on error: sky, sun, title, text and button; no land. If the owner finds the repeated wish too much, use `useWishLands({ index: 2 })`; nothing else changes.

## 12. Footer

One row, `py-8`, on the page's ground: logo (`sm`) · "Fiyatlar 15 dakikaya kadar gecikmeli olabilir. Yatırım tavsiyesi değildir." (13 px muted) · Giriş Yap · Hesap Oluştur (15 px medium, plain links). Signed in: Panel · Ayarlar. Below `sm` stacked with 20 px gaps and `pb-[max(2rem,env(safe-area-inset-bottom))]`. No columns, no second menu, no description of the product.

## 13. Scene work

Small additions; the defaults leave every other page as it is.

**`renderer.ts`**

- `SceneFrame.zoom?: { x: number; y: number; floor: number }` for ridges with `ends`:
  `X(column) = column / (COLUMNS − 1) × width × zoom.x`, `Y(v) = (1 − floor − (v − floor) × zoom.y) × height`, last visible column `today / zoom.x × (COLUMNS − 1)`. Used in the land, the cut, the crest line and the darker band.
- `SceneFrame.soft?: number` (0 to 1): after the sky and before the sun, fill the top `soft × height` with a ramp from the page's ground to the sky's own colour at that height, mixed in OKLab with smoothstep stops. Needs `--background` in the palette.

**`land.ts`, only when `zoom` is given**

- The crest-to-foot blend uses the highest **visible** column. Today it uses all columns, also the future ones, so at the start of the race 95% of NVIDIA's blend lies above what can be seen and the colours slide while scrolling.
- Folds and long ribs are chosen once per ridge at the resting scale over all columns, then only moved and clipped. Choosing them on screen size makes faces appear and vanish while the camera moves. For the same reason do not resample the series per frame: measured on this data, a peak then jumps sideways in up to 18 of 21 frames.

**`RidgeScene`**

- `SceneControl.show(lands, today, sun, zoom?)`, prop `soft`.
- Prop `rides?: number`: the gap in pixels between the sun's edge and the land. When given, the scene itself takes the sun's height from `skylineAt` at the sun's current x, at rest, on the first walk, over a day being read and while the land morphs. Landing: 36 px, phones 32 px. It must look at **all** ridges: today `sunAt` in `RidgeChart` counts only the two data ridges, so over an early day the sun disappears behind a higher far mountain. If it looks right here, use it for compare and the dashboard too.

**`RidgeChart`**

- Render `children` first in the DOM with `relative z-10`.
- Pass `rides` and `soft` through, and `calm` to the far mountains.
- Prop `start?: ReactNode` (replaces the first date and leaves out the quarter ticks), and one for the first tick's left padding; the landing uses `pl-4 sm:pl-8 lg:pl-12`.
- The difference in `aria-valuetext`.

**`lands.ts`** `farLands(far, plot, calm = 1)` multiplies the base's `.28` and the relief by `calm`.

**`LandStrip`** Prop `delay` in ms.

**`lib/ridge.ts`**

```ts
/** Centre of a ball of radius `reach` resting on the land at `x`: max over |d| ≤ reach of h(x + d) + √(reach² − d²). */
skylineAt(ridges, x, reach, box): number
/** First label at its dot, the rest at least `gap` below, all above `bottom`. */
stackDown(wanted, gap, bottom): number[]
```

`reach` is the sun's radius plus the gap. Because it is a ball and not a single column, the sun glides over peaks instead of hopping.

## 14. Motion

| What | Trigger | Duration, easing |
|---|---|---|
| Sun walks to today, land appears under it, the figure reads along | first sight of the hero | `SWEEP_MS` 1.7 s, exists |
| Sentence and answer rise 36 px | page start | 800 ms, `EASE_BRAND`, answer 150 ms later, as today |
| Land morphs, figure counts | a word changed | 1.1 s and 900 ms, exists |
| Sun follows the day being read | pointer, finger, arrow keys | 90 ms there, 340 ms back, exists |
| Strips lay down | list first seen | 900 ms, 90 ms apart |
| Camera, light, strip, labels | scroll position only | none of their own |
| Last line of the race | t reaches 1 | 300 ms fade |
| Receipt prints | a third visible, once | 220 ms per line, 110 ms apart |
| Underline on the receipt | question opened | 240 ms |
| Header button outline ↔ filled | page button leaves or enters | 200 ms |
| Phone menu | tap | 160 ms in, 120 ms out |

Titles do not animate. Nothing loops. Under reduced motion everything stands in its final state and the race is one still screen.

**Intro (`fx/Preloader`)**: I recommend removing it on this page. It draws invented curves for about 2.5 seconds before the sentence can be used, and the hero's first walk now is that opening, with real prices. It is written into `CLAUDE.md`, so **the owner decides**. If it stays: at most 1 second.

## 15. Helpers and tests

Pure code in `src/lib`, tested with Vitest.

| File | Content | Tests |
|---|---|---|
| `wish.ts` (exists) | rounded difference, `dated`, `gapParts`, `wishRows(pairs, skip)`, `compareHref`, `signUpHref` | 24.345,6 and 65.794,4 give the difference of their printed values; a 3-year row starts at 40%; sorting; all rows losing; the link opens as "3 yıl önce" |
| `race.ts` | `leadRuns(values, dates)` with months, `lastTimeLast(...)`, `runningPeak(...)`, `cameraAt(t, …)` | runs cover the whole time without gaps; a tie does not create a run; a winner that never was last returns null; the camera ends at 1 |
| `ridge.ts` (exists) | `skylineAt`, `stackDown` | flat land gives height + reach; one pixel sideways never jumps; labels keep their order and stay above the bottom |
| `turkish.ts` | `inYear(2023)` → "2023’te" | 2020’de, 2021’de, 2022’de, 2023’te, 2024’te, 2025’te, 2026’da, 2027’de, 2029’da, 2030’da, 2040’ta |

## 16. Files

**Change** `pages/LandingPage.tsx`, `landing/WishHero.tsx`, `landing/RaceSection.tsx`, `scene/{RidgeChart,RidgeScene,LandStrip}.tsx`, `scene/{renderer,land,lands}.ts`, `lib/{wish,ridge}.ts`, `ui/disclosure.tsx` (controlled), `ui/segmented.tsx` (touch size), `ui/target-chart.tsx` (neutral line), `pages/RegisterPage.tsx`, `pages/LoginPage.tsx`, `index.css` (`.wish`, `--on-land-b`), `tailwind.config.js` (`land-b`, `front`, `on-land-b`; today it only knows `line-a` and `line-b`), `CLAUDE.md` (landing order; "one shared WebGL2 context", which is no longer true; the intro if it goes).

**New** `landing/{WishSizes,OpenSums,PortfolioSection,ClosingScene,PhoneMenu}.tsx`, `wish/Choices.tsx`, `lib/{race,turkish}.ts` with tests.

**Delete** `landing/{PopularComparisons,FeatureBento,Receipt,FaqAccordion}.tsx`, `compare/PairScene.tsx` (the compare page no longer imports it), `fx/{SectionHeading,RollText}.tsx`, `ScrollProgress` in `Motion.tsx`, `DuelLine` in `ui/sparkline.tsx`. At 19:30 none had a user outside the landing; search again before deleting. `Reveal`, `RevealGroup` and `RevealItem` are then unused too. **Do not delete** `SplitText` (page headers, sign-in) and `TargetChart` (alerts).

**Reused** `SentenceSlot`, `SymbolPicker`, `RidgeChart`, `RidgeScene`, `SceneFigure`, `LandStrip`, `farLands`, `dataLands`, `verdictOf`, `gapWords`, `spokenName`, `assetName`, `Disclosure`, `TargetChart`, `Segmented`, `ErrorState`, `BrandLogo`, `legPrice`, `sampleAt`, `useShowcase`, `useDemoComparison`, `useMarketOverview`, `useSparks`. No new dependency, no new endpoint.

## 17. Accessibility

Contrast, calculated from the tokens at 19:25:

| Pair | Light | Dark |
|---|---|---|
| Ink on the top of the sky | 13.5 | 16.8 |
| Muted text on the top / foot of the sky | 4.6 / 5.3 | 7.5 / 5.4 |
| Text on a neutral strip cell | 9.9 | 10.7 |
| `--on-land-b` on a gold cell | 11.8 | 11.7 |
| Gold line on the page's ground | 3.0 | 13.9 |
| Gold line on the top of the sky | **2.4** | 14.2 |
| Gold land on the page's ground | **1.4** | 12.5 |

So in light mode: gold land on plain ground always needs its line, and a gold underline is never the only sign.

- One `h1`, then `h2` per section. Order in the DOM equals order on screen.
- All targets on phones at least 44 px high (today the portfolio switch is 36).
- The page works by keyboard: words, amount, button, chart, rows, questions, menu. Focus is always visible.
- Pictures are `aria-hidden`; each has its result in text.

## 18. Build order

1. Text that is wrong today: the exchange-rate sentence and the alert promise. Can ship alone.
2. `wish.ts` additions, hero answer with `SceneFigure`, button, links with `next`, dimmed old answer.
3. New order, wish list with `LandStrip`, header states, footer row. The page is already better here.
4. Receipt with questions, portfolio, closing, phone menu.
5. Race in two steps: first sun over the edge, strip, labels and last line with today's moving edge; then the camera. If the camera cannot be made calm, stop after the first step and start at t = .18, so the first frame has land.
6. Delete, then `CLAUDE.md`.

## 19. Done when

- [ ] At 360, 390, 768, 1024, 1440 and 1920, light and dark: no sideways scroll, no text over gold, no cut word. Also at 1366 × 657 and 390 × 664 the button is on the first screen.
- [ ] The amount in the hero equals the difference of the two end labels, for a gain, a loss and a near tie. The landing, the compare page and a shared link say the same words for the same pair.
- [ ] Moving a finger over the chart never moves the button.
- [ ] Never two filled buttons on one screen, at any scroll position.
- [ ] In the list, the tallest point of Şişecam / Sabancı Holding is about a quarter of Ereğli / Tüpraş (₺58.696 against ₺245.169 today), and a ₺276 wish is a line.
- [ ] A tap on a row moves one screen, and the hero then shows the same figure.
- [ ] Race, scrolled slowly up and down: no rock face pops in or out, the sun never touches the land and never jumps, exactly one path is gold except at the moment of overtaking.
- [ ] The last line of the race is true for the data on that day.
- [ ] The receipt's printed digits, multiplied by hand, meet its total within ₺1.
- [ ] Sign up from the hero with changed words: the compare page opens with that sentence and its result.
- [ ] A share listed a year ago with "3 yıl önce" shows the first common day.
- [ ] Showcase switched off: hero, receipt, two rows, closing and footer still make a complete page, and no link leads nowhere.
- [ ] Reduced motion: one still page. Keyboard only: everything reachable, the menu traps focus and closes with Escape.
- [ ] On a mid-range phone the race scrolls without visible stutter.
- [ ] `npm run lint && npm run test && npm run build`.

## 20. Open points

- **Owner decides:** the intro (§14); whether the closing repeats the visitor's wish or shows another pair (§11).
- **Two people, same files.** Someone is editing the scene parts, the compare page and `lib/wish.ts` right now. Agree on a hand-over first; steps 1, 3 and 4 touch the fewest of those files.
- **Camera risk.** Nothing here has been seen moving. The frames were calculated and sketched as stills. Try the camera with real scrolling before building the strip's fine details around it.
- **Shared parts.** The rounding rule, the DOM order and the sun that rides on the land reach every page that uses these parts. Look at dashboard, compare and the shared result too.
- **Live data moves.** Rows can change places, and today's "Fark etmezmiş" sits at 0.99%, right on the border; it may read "₺300 daha fazla" tomorrow. Text must come from the helpers, never from this file.
