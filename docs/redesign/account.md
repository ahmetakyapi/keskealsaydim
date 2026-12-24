# Account: Giriş Yap, Hesap Oluştur, Ayarlar, 404

Written 24 December 2026 from the stills in `scratchpad/base/`, the source under `./frontend/src` and the Go handlers. The app was not run and no browser was opened. Layouts were tested as still sketches with the live tokens, the self-hosted font and real prices, at 390, 768, 1024, 1366 and 1440 px in both themes: see section 20. The land in the sketches is drawn by the app's own painter, run outside the app. Names of shared code are as they stood at 19:45; it is still moving, so check before importing. Bar, navigation, page widths, button sizes, dialog shape and the masking of amounts are decided in `shell.md`; this text follows it.

Paths are relative to `frontend/src` unless they start with `api/` or `pkg/`.

---

## 0. Verdict

| Page | Visual | Hierarchy | Originality | Usability | Detail |
| --- | --- | --- | --- | --- | --- |
| Giriş Yap, Hesap Oluştur | 6 | 5 | 5 | 4 | 4 |
| Ayarlar | 5 | 4 | 3 | 4 | 4 |
| 404 | 6 | 5 | 5 | 4 | 5 |
| Together | 6 | 5 | 4 | 4 | 4 |

The door of the app is a template: a rounded picture on the left that says nothing you can check, a small card floating in a lot of empty ground on the right, and on a phone, where most people are, no picture at all. Settings is a tidy form with three boxes in which three controls do nothing, one control changes your theme behind your back, and the button that deletes everything looks like the one that signs you out. The 404 is a joke with big digits and no way on.

---

## 1. What is wrong today

### High

| # | Where | What happens | Fixed in |
| --- | --- | --- | --- |
| H1 | `pages/SettingsPage.tsx:95-101`, `stores/themeStore.ts:112-116` | Opening Ayarlar replaces the theme on this device with the one stored on the account. The still `settings-1440-dark.webp` is rendered in light, which is this bug caught on camera. The comment in `themeStore.ts:87-91` promises the opposite. The header menu (`layout/DashboardLayout.tsx:430-445`) never saves its choice to the account, so the two keep fighting. | 3.8, 9 |
| H2 | `pages/LoginPage.tsx`, `pages/RegisterPage.tsx`, `layout/AuthShell.tsx:36` | Phones get no picture: `hidden lg:block`. The first screen after the landing page is a grey card with a logo tile. Fields are 40 px tall with 15 px text, so iOS zooms the page on focus. The eye button is 32 px. | 4, 5, 6 |
| H3 | `landing/WishHero.tsx:188`, `pages/RegisterPage.tsx:97,249`, `pages/LoginPage.tsx:158` | The wish is lost at the door. The hero's button goes to a bare `/register`, register always ends on `/dashboard`, and the links between the two forms drop `next`. Somebody who just built "Keşke 3 yıl önce…" has to build it again. | 3.9, 5.1, 7 |
| H4 | `layout/AuthShell.tsx:27-57` | The picture has no name, date or figure on the land, while the sentence above it claims ₺67.625. The one thing that makes this product trustworthy, real prices you can check, is missing exactly where people decide to trust it. | 5 |
| H5 | `pages/SettingsPage.tsx:221-241, 293-299, 332-343` | Three controls do nothing or something else. `experienceLevel` is read by no screen. `notifyPriceAlerts` is stored (`api/users/me.go:237`) and never read by `evaluateAlerts` in `api/alerts/index.go`: switch it off and alarms still arrive. `compactMode` says "Kart ve tablolarda" and changes only the page padding (`DashboardLayout.tsx:475,482`). | 9 |
| H6 | `pages/SettingsPage.tsx:371-374` | "Çıkış Yap" in Ayarlar only clears the browser. The refresh token stays valid for 7 days. The header's button does revoke it (`DashboardLayout.tsx:159-171`). | 3.8 |
| H7 | `pages/SettingsPage.tsx:583,649` | To delete an account you must type `HESABIMI SIL`. Correct Turkish, "HESABIMI SİL", keeps the button disabled with no reason given. | 10.1 |

### Medium

| # | Where | What happens | Fixed in |
| --- | --- | --- | --- |
| M1 | `pages/SettingsPage.tsx:494-496` | After a password change the success message is shown and the page is replaced in the same tick. Nobody has ever read it. | 8.3 |
| M2 | `pages/SettingsPage.tsx:591-592` | Deleting the account ends on the landing page without a word. | 8.4 |
| M3 | `layout/AuthShell.tsx:35-57`, `pages/LoginPage.tsx:83-86` | Two headlines compete ("Rakamlar Sizi Bekliyor" at 63 px, "Tekrar Hoş Geldiniz" in the card), plus a subtitle. New people from the landing page are greeted with "Tekrar". | 5, 6 |
| M4 | `pages/RegisterPage.tsx:35-44, 79-83, 188-206, 241` | The checklist demands a letter and a digit, the submit rule does not. The checklist appears while typing and pushes the button down. The button is disabled without a reason. | 7 |
| M5 | `pages/RegisterPage.tsx:209-229` | A fourth field, "Yatırım Deneyiminiz", with the promise that the app adapts to it. It does not. | 7 |
| M6 | `pages/LoginPage.tsx:19` | There is no password reset, and people are told on the sign-in page, after they have already lost the password. The useful moment is when they choose it. | 6, 7 |
| M7 | `pages/NotFoundPage.tsx:28-33, 39, 51-74, 91-116` | 33 px taller than the screen at 1440 × 900. Buttons lie on the ridge line, on phones on the sun. "Giriş Yap" carries a magnifying glass. Digits drop, tilt and pull towards the pointer and explain nothing. The way on is a guess the visitor has to make. | 11 |
| M8 | `pages/SettingsPage.tsx:187-404` | Three cards, nine helper texts, the name three times, "Son Giriş" which is always this very login. 1730 px tall on a phone for four decisions. | 9 |
| M9 | `pages/SettingsPage.tsx:345-399` | Şifre Değiştir, Çıkış Yap and Hesabı Sil are the same grey 36 px outline button. | 9.4 |
| M10 | base stills `settings-1440-light.webp`, `settings-390-light.webp` | Blue avatar, blue theme tile, blue switches. Blue is meant for the main button. | 9 |
| M11 | both forms | A failed submit moves the focus nowhere. | 6.3 |

### Low

| # | Where | What happens |
| --- | --- | --- |
| L1 | `pages/LandingPage.tsx:343`, `pages/RegisterPage.tsx:51` | "Kayıt Ol" in two places, "Hesap Oluştur" everywhere else. |
| L2 | `DashboardLayout.tsx:448-455` | "Hesap Bilgilerim" goes to `/settings#hesap`, which nothing handles. It is "Ayarlar" twice. |
| L3 | `ui/button.tsx:29` | `h-13` is not a Tailwind 3 class, so `size="xl"` has no height. |
| L4 | `App.tsx:82-87` | `/login` and `/register` are two worlds, so the whole page fades out to swap two fields. |
| L5 | `pages/SettingsPage.tsx:651` | Two spinners in the delete button. |
| L6 | `pages/SettingsPage.tsx:312`, `pages/StockDetailPage.tsx:79` | An unset chart range is 1 month in Settings and 1 year on the page it controls. |
| L7 | `pages/SettingsPage.tsx:169-180` | The error state has no `h1`. |
| L8 | `themeStore.ts:97`, `index.html:59` | First visit is always dark, whatever the device says. |
| L9 | `pages/SettingsPage.tsx:187,192` | `lg:grid-cols-2` inside the shell. House rule is `xl`. |
| L10 | `pkg/respond/ratelimit.go:54-58` | "300 saniye sonra tekrar deneyin". The number is the whole window, in seconds. |

---

## 2. The idea: "Son Gelişiniz"

The product asks one question: what if I had bought on that day? It needs a day in the past and today. Your own visits are such days.

**When you leave, the app marks the day. When you come back, the door shows what that day has become.**

> **İyi ki O Gün Almamışım**
> Son gelişiniz 9 Eylül. O gün BIST 100'e yatırılan ₺10.000 bugün ₺7.649 eder.

The mark is a flag: a thin pole planted on the land, a small chip flying from its top. Behind it the land is grey, because that is just history. From the flag to today it is gold, because that is what you did not buy. Your own money is a flat line from the foot of the flag to today: money that stays put has no mountain.

The same flag serves every page in this group:

| Moment | The flag says | Where it stands |
| --- | --- | --- |
| Coming back | Son Gelişiniz / 9 Eylül | on that day |
| Opening an account | your name as you type it / 24 Aralık | on the edge of the land, over open sky |
| Just signed out | Son Gelişiniz / 24 Aralık | on the edge, today |
| A wrong address | Yol Burada Bitiyor | where the path breaks off |

**Why it can only be ours.** It needs real daily prices, the sentence "keşke / iyi ki", land that stops at today, and a visitor with a date. Remove any one and it falls apart.

**Checked with real prices.** On 24 December 2026, BIST 100 is lower than on most recent days: since 9 September −23,5 % (₺7.649), since 11 November −4,9 %, since 24 November +1,2 % (₺10.117), since 7 December +3,8 %. So "İyi ki" is the common case this month and must look as good as "Keşke". It does: see `frames/login-since-1440-light.webp` and `frames/login-since-1440-dark.webp`.

**What it does not do.** It stores one calendar date in this browser. No name, no e-mail, no amount.

Settings carries the same voice the other way round: the settings are sentences, and each one shows its own effect (section 9).

---

## 3. Build these first

### 3.1 Small requests to the owner of `components/scene`

Already there and used here: `farLands`, `dataLands` (`scene/lands.ts`), `useFarSeries`, `sunRadius`, `RidgeScene`'s `onWalk`. Nothing below changes how a scene looks.

| Request | Why | Without it |
| --- | --- | --- |
| Export `End` and `Dot` from `RidgeChart.tsx` (432, 463) | The door shows the same chips and dots without the slider | Move them to `scene/marks.tsx` |
| `DateStrip`, which the panel's spec already takes out of `RidgeChart`: allow two stops, first day and "Bugün", the first label at the text's own left edge (40 / 32 / 16 px) | Dates under the door's picture | Two absolutely placed labels |
| `readScenePalette(from: Element = document.documentElement)` (`renderer.ts:194`) and, in `index.css`, `:root, .dark { … }` instead of `:root { … }` for the token block | A small window can show the other theme (3.6). Today dark lives in `:root`, light in `.light`, and there is no `.dark` selector. `scenePaletteFor(theme)` caches the page's own colours, so it cannot serve here | The windows in 9.3 cannot be built |

### 3.2 `lib/visit.ts`, with tests

```ts
export const VISIT_KEY = 'ka-last-seen';

/** Stores today as a local calendar day. Storage that refuses is not an error. */
export function markVisit(): void;
/** 'YYYY-MM-DD', or null when missing, malformed or in the future. */
export function lastVisit(): string | null;
export function forgetVisit(): void;

/** The days the picture shows. The mark lands at 31–77 % of them. */
export function visitWindow(last: string, today: string): { from: string; interval: '1d' | '1wk' } | null;
// null below 7 or above 1826 days
// from = last − max(23, round(0.45 × days between)); '1wk' above 730 days

/** ₺10.000 on the first close on or after that day. */
export function visitWorth(closes: { date: string; close: number }[], last: string):
  { values: number[]; mark: number; worth: number; change: number; sameDay: boolean } | null;
// mark is 0 … 1; change is a fraction; sameDay is false when that day had no close
// null with fewer than 5 closes after the mark

export const visitHeadline = (change: number) =>
  change >= SAME ? 'Keşke O Gün Alsaydım'
  : change <= -SAME ? 'İyi ki O Gün Almamışım'
  : 'Çok Şey Kaçırmamışım';
```

`SAME` is the 1 % of `lib/wish.ts`; export it there. Three specs name three limits (1, 3 and 0,5 %); the app needs one, or the same pair is a "keşke" on one page and "fark etmezmiş" on the next.

**When to mark. This is the part that is easy to get wrong.** `isAuthenticated` is persisted (`stores/authStore.ts:70-75`), so a returning visitor with a dead session first mounts the app shell and is then thrown to `/login`. Marking on mount would overwrite the very date the door is about to show. Mark only after the server has answered:

```ts
// DashboardLayout.tsx
const known = Boolean(profile); // useUserProfile().data, never the persisted user
useEffect(() => {
  if (!known) return undefined;
  markVisit();
  const leave = () => document.visibilityState === 'hidden' && markVisit();
  document.addEventListener('visibilitychange', leave);
  return () => document.removeEventListener('visibilitychange', leave);
}, [known]);
```

Also mark in `useSignOut` (3.8). Clear on account deletion.

### 3.3 `cutRidge` in `lib/ridge.ts`, with a test

```ts
/** The part of a ridge between two places, 0 … 1. Outside it the land is gone. */
export function cutRidge(ridge: Ridge, from: number, to = 1): Ridge;   // −0.06 outside
```

Used for the gold half after the flag and for the cliff on the 404. Pass `ends: true` with every cut ridge. No renderer change, checked with the painter: the crest line runs down the cliff by itself, which reads as its edge.

### 3.4 `lib/auth-picture.ts`, with tests: nothing ever lies under the words

The first sketches had the flag running into the sentence at 1024 × 768 and into the headline at 390 × 664. A table of positions per width does not solve that, a rule does. Measure the text, then place the land, the flag and the sun around it.

```ts
export interface TextLine { right: number; bottom: number }  // px from the picture's top left
type Size = 'phone' | 'tablet' | 'desktop';                  // below 640, below 1024, above

/** `height` is the land and its sky, without the date strip. */
export function placeLand({ height, lines, flag, size }: {
  height: number; lines: TextLine[]; flag: boolean; size: Size;
}): { top: number; pole: number } {
  const bottom = Math.max(0, ...lines.map((line) => line.bottom));
  const pole = !flag ? 0 : height < 260 ? 48 : { phone: 56, tablet: 84, desktop: 96 }[size];
  const gap = flag ? 16 : size === 'phone' ? 24 : 40;
  return { pole, top: clamp(1 - (bottom + gap + pole) / height, 0.3, size === 'desktop' ? 0.5 : 0.52) };
}

/** `chipTop`: upper edge of the highest end chip, px. Known once the land is placed. */
export function placeSun({ width, height, lines, chipTop, size }: {
  width: number; height: number; lines: TextLine[]; chipTop?: number; size: Size;
}): Place {
  if (size === 'phone') return [0.9, 1 - 34 / height];                     // beside the logo
  const r = sunRadius(width, height);
  const under = Math.max(0, ...lines.filter((line) => line.right > 0.86 * width - 2.5 * r).map((line) => line.bottom));
  let y = Math.max(0.26 * height, under && under + 8 + 2.5 * r);           // whole halo under the words
  if (chipTop !== undefined) y = Math.min(y, chipTop - 8 - r);             // or as low as the chip allows
  return [0.86, 1 - Math.max(y, under && under + 8 + r, r + 8) / height];  // the disc never touches words
}
```

The disc never touches words or chips. The halo may reach under words only when there is no room (768 × 1024 and 1366 × 650 with a wish). `chipTop` is the smaller of the two chip centres after `spreadLabels` (centres 64 px apart, 50 on phones) minus half a chip (29, 22). `top` is the highest the money may reach (`Plot.top`). `floor` is 0.16, or 0.14 when the land is under 300 px tall. `lines` come from `Range.getClientRects()` over the headline and the visible sentence, read in a layout effect, after `document.fonts.ready` and on every resize of the picture.

Checked on 13 cases with `spec/tmp/account/place.mjs`: at least 16 px between words and flag, the disc on nothing.

| Window | Picture | Land height | `top` | Sun | Pole |
| --- | --- | --- | --- | --- | --- |
| 1440 × 900 | `since`, `edge` | 856 | .50 | .86 .74 | 96 |
| 1440 × 900 | `wish` | 856 | .50 | .86 .63 | none |
| 1366 × 650 | `since` / `wish` | 606 | .47 / .50 | .86 .74 / .86 .58 | 96 / none |
| 1024 × 768 | `since` / `wish` | 724 | .45 / .50 | .86 .74 / .86 .63 | 96 / none |
| 768 × 1024 | `since` / `wish` | 532 | .52 | .86 .74 / .86 .61 | 84 / none |
| 390 × 844 | login / register | 490 / 322 | .52 / .49 | .90 .93 / .90 .89 | 56 |
| 390 × 664 | login / register | 310 / 228 | .47 / .32 | .90 .89 / .90 .85 | 56 / 48 |
| 390 × 664 | register with a wish | 196 | .41 | .90 .83 | none |

### 3.5 `components/scene/Flag.tsx`

Props: `x`, `y` (percent, the foot), `pole` (px), `title`, `line?`, `strong: 'title' | 'line'`, `side: 'left' | 'right'`, `up: boolean`. Decorative: the parent is `aria-hidden`.

- Pole: `absolute w-[2.5px] -translate-x-1/2 bg-line-a`, `transform-origin: bottom`.
- Foot: the exported `Dot`, 9 px, `bg-line-a`.
- Chip at the top of the pole, touching it: `rounded-xl bg-background px-2.5 py-1.5 text-xs leading-[1.3] sm:px-3 sm:py-2 sm:text-sm whitespace-nowrap`. Two lines, one of them `font-semibold`. Names: `max-w-[11rem] truncate`. A pole is never shorter than its chip.
- The chip flies to the right when the foot is left of the middle of the data, otherwise to the left. On the edge scenes always to the right, over open sky.
- Enter: pole `scaleY` 0 → 1 in 500 ms `EASE_BRAND` when `up` turns true (12); chip fades in over 240 ms, 200 ms later. Under reduced motion it simply stands there.

### 3.6 `components/scene/SkyWindow.tsx`

A view the size of a word: sky, sun and one real history, in a theme of its own.

- Props: `sky: 'light' | 'dark' | 'split' | 'page'`, `lands: 'pair' | number[]`, `className` (size and radius).
- `<span aria-hidden className="relative inline-block shrink-0 overflow-hidden">` with one canvas inside a `<span className="light">` or `<span className="dark">`; `split` has two, clipped to the left and the right half with `clip-path`, same ridge in both, so the land runs from day into night.
- Painted once with the scene's own `paint()`, **as a miniature**: give it three times the width and height, `scale: devicePixelRatio / 3` and three times the sun's radius. At its true size the line with its casing is 4.75 px thick and eats a 40 px picture; a third of that is right (both were drawn). `today: 1`, `ends: true`, sun radius `max(3.2, 0.13 × height)` before the factor, palette from `readScenePalette(itsOwnElement)`. Repaint on resize, on new values and, for `page`, on theme change. No loop, no pointer.
- `'pair'` is the landing page's own picture: ink in front, gold behind, one far mountain, from `useShowcase()`; plot .66 / .24, sun `[.28, .72]`, the night half of `split` `[.76, .76]`. A list of numbers is one land in tone `a`, sun `[.76, .76]`. Never a neutral one alone: it disappears at night at this size.

### 3.7 Shared controls

- `ui/input.tsx:35`: `text-sm` → `text-base md:text-sm`. 16 px on phones everywhere ends the iOS zoom on every form of the app. The door and the password dialogs use the field's `size="lg"` of `shell.md` 6.2: 48 px, 16 px text at every width.
- `ui/button.tsx:29`: `xl` goes, `lg` is 48 px (`shell.md` 6.1).
- `components/auth/PasswordField.tsx`: label, input, eye button `h-11 w-11` inside the field at the right (`aria-pressed`, "Şifreyi Göster" / "Şifreyi Gizle"), and one 18 px line under it for hint, error or caps lock ("Büyük harf kilidi açık.", from `getModifierState('CapsLock')`). **No dots as a placeholder**: they look like a password that is already there.
- `components/wish/Choices.tsx`: the list that is private in `landing/WishHero.tsx:216-243`, taking strings as well as numbers; new optional `media` (left) and `aside` (right) per row.
- `wish/SentenceSlot.tsx`: new `busy?: boolean`, which adds `slot-busy` (12). The word itself goes into `<span className="min-w-0 truncate">`, because `.slot` is `nowrap` and a long word runs off the page today. `.slot` also allows `slot-wrap` for a person's name: `white-space: normal; overflow-wrap: anywhere; text-align: left`, at most two lines.

### 3.8 Two hooks that end double work

**`hooks/useSignOut.ts`**, used by the header menu and by Ayarlar: revoke (`authService.logout(refreshToken)`, failure ignored, 3 s limit) → send pending undoable deletes → `markVisit()` → `logout()` (which also clears `keske:last-asked` and `ka-recent`) → `location.replace('/login?reason=signed-out')`.

**`hooks/useSaveTheme.ts`**, used by the header menu, by Ayarlar and once after opening an account: `setTheme(theme)` at once, then `updateMe({ theme })` if signed in. If saving fails, `notify.failed`: "Görünüm bu cihazda değişti, hesabınıza kaydedilemedi."

`stores/themeStore.ts`:

- New persisted `chosen: boolean`. `setTheme` sets it. Old stored state without it counts as chosen when its theme is not `dark` (the old default). The mere presence of `yoa-theme` proves nothing, because `syncTheme` writes the default back on the first load.
- `hydrateFromProfile` → `adoptTheme(theme)`: does nothing when `chosen` is true. Called once after a successful sign-in, never from Ayarlar.

### 3.9 Data helpers

- `lib/next-path.ts`: `questionFromNext(next: string | null): Question | null`. Only for `/compare` with both `a` and `b` in the address; the rest is `readQuestion()` and `missingIn(question) === null` from `lib/ask.ts`, so old links with `from` and new ones with `since=36m` both work. Rejects what `safeNextPath` rejects.
- The answer is `useComparison(question)`, same cache key as Karşılaştır: after signing in the result is already there. Put it in its own `WishPicture`, mounted only with a question.
- Links to the door: `/register?next=${encodeURIComponent('/compare?' + new URLSearchParams(writeQuestion(question)))}`. One helper for landing, shared page and door (`signUpHref` in `landing.md`).
- `lib/format.ts`: `formatDayMonth(value)`: "9 Eylül", with the year only when it is not this year.
- `lib/account.ts`: `joinTr(items)`: "a", "a ve b", "a, b ve c". (`Intl.ListFormat` has no types with the project's `lib: ES2020`.)
- `safeNextPath(null)` returns `/dashboard`, so forward `next` only when the raw parameter exists.

---

## 4. The door: one frame for both forms

`layout/AuthShell.tsx` becomes a layout route: picture and form column, with `<Outlet context={{ setGuest }} />` for the form. `worldOf` returns `auth` for `/login` and `/register`, so moving between them keeps the land and changes only the fields.

```tsx
<div className="min-h-svh bg-background max-lg:flex max-lg:flex-col lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(26rem,1fr)]">
  <section className="relative isolate overflow-hidden max-lg:min-h-[17rem] max-lg:max-h-[36rem] max-lg:flex-1 lg:sticky lg:top-0 lg:h-dvh">…picture…</section>
  <main className="px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:mx-auto sm:w-full sm:max-w-[28rem] sm:px-4 sm:pt-8 lg:mx-0 lg:flex lg:max-w-none lg:items-center lg:justify-center lg:px-8 lg:py-12">
    <div className="w-full lg:max-w-sm">…form…</div>
  </main>
</div>
```

No card, no inset, no rounded frame. The picture runs to the edges; the form stands on the page.

| | Phone | 640–1023 | 1024–1279 | 1280 and up |
| --- | --- | --- | --- | --- |
| Picture | top, takes the height the form leaves, at least 17 rem | top, at most 36 rem | left 1.25 fr, full height, sticky | same, 800 px at 1440 |
| Date strip | 44 px, inside the picture's foot, `bg-background` | same | same | same |
| Logo | 32 px mark at 16 / 12 + safe area | 40 px at 32 / 28 | 40 px at 32 / 40 | 40 px at 40 / 40 |
| Headline (`h2 .display`) | one line, `text-[clamp(1.5rem,7.2vw,1.75rem)] leading-[1.1]`, top 60 px + safe area | 40 px, one line | 44 px, `max-w-[8.2em]`, top 124 px | 56 px, same (64 px from 1536) |
| Sentence | `sr-only` | `sr-only` | 18 / 26, `max-w-[22rem]`, 18 px under the headline, `text-foreground/85` | `max-w-[25rem]` |
| Land ends at (`today`) | .66, edge .62 | .76, edge .70 | .76, edge .70 | .80, edge .74 |
| Page title `h1` | `sr-only` | `sr-only` | 32 / 38, 600, left | same |
| Form | 358 px | 26 rem, centred | 24 rem, centred in its column | same |

**Low windows** (max-height 44 rem, so most 1366 × 768 laptops): logo top 24 px, headline top 88 px, sentence `sr-only`. See `frames/sheet-laptop-1.webp`.

**Phone heights.** The picture takes what is left, so the button never leaves the first screen. Form blocks: login 274 px, register 442 px, notice + 38 px, padding 36 px.

| Screen | Login | Login with notice | Register | Register with a wish |
| --- | --- | --- | --- | --- |
| 390 × 844 | picture 534 | 496 | 366 | 328 |
| 390 × 664 | 354 | 316 | 272, page scrolls 62 px, button ends at 636 | 240, page scrolls, button ends at 642 |

For the last case the wish scene lowers the minimum to 15 rem; it has no flag to make room for.

**Fields.** Label 15 / 22, 500; 6 px; field 48 px, 16 px text, `rounded-lg`, no icon inside. 16 px between fields, 20 px to the button. Button `size="lg"`, 48 px, with an icon (`LogIn`, `UserPlus`, 18 px). On a phone as wide as the fields, from 640 px at its natural width, left under them: the owner turned down stretched buttons on 21 December. Focus on a change of form goes to the first field with a fine pointer, to the `h1` (`tabIndex={-1}`) without one. Link row 16 px below, 15 px, touch height 44 px. From 1024 px: `h1`, then 28 px to the first label; with a notice 8 px, the notice, 24 px.

**The logo is the way home.** `Link to="/"` with `aria-label="Keşke Alsaydım, ana sayfa"`. "Ana sayfaya dön" goes.

---

## 5. What the picture shows

Built from `RidgeScene sweep`, `farLands`, `Flag`, `End`, `Dot`, `DateStrip`. It has no slider: a door must not put a chart's keyboard stop in front of the e-mail field. Everything on the land is `aria-hidden`; headline and sentence say the same in real text.

```ts
const wish = questionFromNext(params.get('next'));
const kind =
  wish ? 'wish'
  : mode === 'register' || reason === 'signed-out' ? 'edge'
  : visitWindow(lastVisit(), TODAY_ISO()) ? 'since'
  : 'pair';
```

Read `reason` once into state and drop it from the address (`replace`), so a reload a week later shows the flag and not "Bugünü İşaretledik".

### 5.1 `wish`: your own comparison, waiting

When: `next` is a comparison. From the hero, from a pair on the landing page, from a shared result, from an expired session. On both forms.

- Land: `[...farLands(useFarSeries(a, b), plot), ...dataLands(valuesA, valuesB, plot)]`. End chips with symbol and value. Strip: "Ara 2023 … Bugün".
- Words come from `lib/wish.ts`, never written twice: `periodWords`, `amountWords`, `verdictOf(a, b, name)`; names by `spokenName` in the sentence and `assetName` in headlines.

| | Headline from 640 px | On phones | Sentence |
| --- | --- | --- | --- |
| The other did better | Keşke THYAO Yerine ASELS Alsaydım | Keşke ASELS Alsaydım | 3 yıl önce ₺10.000 ile THYAO yerine ASELS alsaydınız bugün **₺67.829** daha fazlanız olurdu. |
| Worse | İyi ki THYAO Almışım | same | … bugün **₺X** daha azınız olurdu. |
| Within 1 % | Fark Etmezmiş | same | the first half of the sentence, then "İkisi de aynı yere çıktı." |

- "ile" is dropped for a number of shares ("100 adet THYAO yerine …"). A range that ended before today leaves out "bugün", and the strip ends with its last date. The headline that fits a phone is decided by width, not by a second text: if the long one breaks, use the short.
- Notice in the form: "Karşılaştırmanız hazır, girişten sonra açılır." On register: "Karşılaştırmanız hazır, kayıttan sonra açılır."

### 5.2 `since`: the day you were last here

When: login, last visit between 7 days and 5 years ago.

- Data: `useStockHistory('XU100.IS', from, today, interval)`, public and already cached. `visitWorth` gives ₺10.000 on the first close on or after that day.
- Land: the whole history neutral (`ends`, no tone); over it `cutRidge(same heights, mark × today)` with `tone: 'b'`. Two or three neutral mountains behind.
- Your money: a 2.25 px `bg-line-a` line at ₺10.000 from the foot of the flag to today. Casing only at night, where it crosses bright gold: `dark:shadow-[0_0_0_1.25px_hsl(var(--seam))]`. By day the seam is ink too and would double the line.
- Flag: "Son Gelişiniz" / "**9 Eylül**".
- End chips: "BIST 100 **₺7.649**" on gold, "Cebinizde **₺10.000**" on the line. `spreadLabels` keeps their centres one chip height plus 6 px apart (about 64 px, 50 px on phones).
- Headline: `visitHeadline(change)`. Sentence: "Son gelişiniz 9 Eylül. O gün BIST 100'e yatırılan ₺10.000 bugün **₺7.649** eder." On a day without trading: "Son gelişiniz 6 Eylül. Sonraki iş günü BIST 100'e yatırılan ₺10.000 bugün …"
- Strip: "23 Tem … Bugün".

### 5.3 `pair`: nobody we know

When: login without a wish and without a usable date. THYAO and ASELS over 3 years with `useDemoComparison`, as today, now with chips and dates.

- Headline: "Keşke Aselsan Alsaydım" / "İyi ki Aselsan Almamışım". Sentence as it is written today in `AuthShell.tsx:48-57`, which already handles "daha azına". The chips carry the symbols, THYAO and ASELS: "Türk Hava Yolları" does not fit beside the cut on a phone.

### 5.4 `edge`: from here on it is yours

When: register without a wish, and right after signing out.

- Land: BIST 100, Altın, NVIDIA and THYAO over five years from `useShowcase()`, all neutral, **none mirrored, all of them ending today**. To the right only open sky. The first sketch let one mountain run on past today; the empty side is stronger and truer. Farthest to nearest, with `near` 0, .34, .68, 1: NVIDIA, Altın, BIST 100, THYAO. Each is `chartRidge(values.map(Math.log), heightScale([logs], itsPlot), today)` with `ends: true` and no tone; `itsPlot` starts at .30, .16, .06 and 0 of (top − floor) above the floor and is .62, .62, .66 and .80 of it tall. Dolar stays out: it is a slope, not a mountain.
- Flag on the edge of the nearest ridge, flying over the empty side.
- Strip: "Ara 2021 … Bugün".

| | Register | Just signed out |
| --- | --- | --- |
| Headline | Buradan Sonrası Sizin | Bugünü İşaretledik |
| Sentence | Dağlar son 5 yılın gerçek fiyatları. Yatırımlarınızı ekledikçe kendi dağınız da burada yükselir. | 24 Aralık. Döndüğünüzde bu günden sonra ne değiştiğini burada göreceksiniz. |
| Flag | **Ahmet** / 24 Aralık. First word of the name, as it is typed; "Siz" while empty | Son Gelişiniz / **24 Aralık** |

### 5.5 While it loads, and when it cannot

- The CSS sky (`.scene`), the logo and the form are there at once. The form never waits for the picture.
- Headline and sentence appear together with the data (fade 240 ms). Their space is reserved. Never show `pair` first and `since` a moment later.
- `since` or `wish` fails, or takes longer than 4 s: `pair`. If that fails too: sky, and the headline "Keşke Alsaydım" without a sentence. `edge` without data: sky and its own headline, no sentence, no flag, because there is nothing to stand on. No error message; the picture is not what people came for.

---

## 6. Giriş Yap

`pages/LoginPage.tsx` keeps only the form.

### 6.1 Content, top to bottom

1. `h1` "Giriş Yap" (visible from 1024 px).
2. One notice at most, 15 / 22, `text-foreground/85`, `role="status"`, no box, no icon. 8 px under the `h1`; on phones above the first field. First match wins:

| Reason | Text |
| --- | --- |
| `expired` | Oturumunuzun süresi doldu. Kaldığınız sayfa girişten sonra açılır. |
| `password` | Şifreniz değişti. Yeni şifrenizle giriş yapın. |
| `signed-out` | Çıkış yaptınız. |
| a wish in `next` | Karşılaştırmanız hazır, girişten sonra açılır. |
| any other `next` | Bu sayfayı görmek için giriş yapın. |

3. E-posta: `type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} enterKeyHint="next"`, placeholder "ornek@eposta.com".
4. Şifre: `PasswordField`, `autoComplete="current-password" enterKeyHint="go"`. At the right end of the label row: "Şifremi Unuttum", 15 px, 500, `text-primary`, touch height 44 px. In the DOM after the field, so Tab goes e-mail, password, eye, "Şifremi Unuttum", button.
5. "Giriş Yap".
6. "Hesabınız yok mu? **Hesap Oluştur**", carrying `next` and the typed e-mail (router state).

`autoFocus` on the e-mail only with a fine pointer. On a phone the keyboard would cover the picture before anyone has seen it.

### 6.2 "Şifremi Unuttum"

There is no reset yet, so the link does not pretend. It opens a line under the field (`aria-expanded`, 15 px):

> Şifre sıfırlama henüz yok. Telefonunuzun ya da tarayıcınızın kayıtlı şifrelerine bakın. Bulamazsanız başka bir e-posta ile yeni bir hesap açabilirsiniz.

On phones the picture gives up the height, the button stays where the thumb expects it.

### 6.3 Errors

- Checked on submit, then live for the field that failed. "E-posta adresinizi yazın." / "Geçerli bir e-posta adresi yazın." / "Şifrenizi yazın." in the 18 px line under the field, `text-danger`, `aria-describedby`, `aria-invalid`. Focus goes to the first wrong field.
- Wrong pair (401): "E-posta veya şifre hatalı." between password and button, `role="alert"`; both fields `aria-invalid`; focus to the password with its text selected.
- Too many tries (429): "Çok fazla deneme oldu. 5 dakika sonra tekrar deneyin.", minutes from `Retry-After`. The button stays active, because the header gives the whole window and not the time left.
- Network: the existing texts of `lib/api-error.ts`.
- Pending: the button's own spinner, label unchanged, fields `readOnly`.

---

## 7. Hesap Oluştur

`pages/RegisterPage.tsx`, form only. Three fields instead of four. Page title and every link say "Hesap Oluştur".

1. `h1` "Hesap Oluştur".
2. With a wish: "Karşılaştırmanız hazır, kayıttan sonra açılır."
3. Ad Soyad: `autoComplete="name"`, placeholder "Adınız Soyadınız". Calls `setGuest(firstWord)`; the flag follows letter by letter.
4. E-posta as above.
5. Şifre: `autoComplete="new-password"`. One rule, the one the server has: 8 characters, at most 72 bytes. The line under it has a fixed height and never moves the button:

| State | Line |
| --- | --- |
| empty | En az 8 karakter. Sıfırlama henüz yok, bu şifreyi kaydedin. |
| 5 typed | 3 karakter daha. Sıfırlama henüz yok, bu şifreyi kaydedin. |
| 8 or more | Yeterli uzunlukta. Sıfırlama henüz yok, bu şifreyi kaydedin. |
| over 72 bytes | Şifre çok uzun. Daha kısa bir şifre yazın. |

   Longest 330 px at 13 px, so one line from 360 px up. No colour change, no ticks.
6. "Hesap Oluştur", never disabled.
7. "Zaten hesabınız var mı? **Giriş Yap**", with `next` and e-mail.
8. "Keşke Alsaydım yatırım tavsiyesi vermez; veriler bilgilendirme amaçlıdır." 13 px, `text-muted-foreground`.

Errors: "Adınızı yazın, en az 2 karakter." E-mail taken (409), under the e-mail: "Bu e-posta adresi zaten kullanılıyor." followed by a "Giriş Yap" link that carries the address.

After success: `setAuth`, `saveTheme(current theme)` so a new account no longer starts as "dark" for everyone, then `navigate(safeNextPath(next), { replace: true })`. A carried wish opens on Karşılaştır and runs by itself, because the address has `a` and `b`.

`experienceLevel` is not sent; the server accepts that. The column stays.

---

## 8. Leaving

### 8.1 Çıkış Yap
From the header menu or Ayarlar: `useSignOut`. It ends on `/login?reason=signed-out` with the `edge` picture and the flag on today. Today people are dropped on the landing page, as if they had never been here.

### 8.2 Session expired
`services/api.ts` `forceLogout`: before `logout()`, put the e-mail into `sessionStorage['ka-email']`. Login fills the field once and removes the key. Never after an explicit sign-out. The toast in `LoginPage.tsx:40-44` goes; the notice line says it where people look.

### 8.3 Password changed
`markVisit`, stash the e-mail, `logout()`, `/login?reason=password&next=/settings`. The confirmation is the notice on the page where they land.

### 8.4 Account deleted
`forgetVisit()`, `sessionStorage['ka-notice'] = 'deleted'`, `ka-intro-seen = '1'` so the intro does not cover it, `logout()`, `/`. `App.tsx` reads the key once and shows the toast "Hesabınız ve kayıtlı her şey silindi."

---

## 9. Ayarlar

### 9.1 The page in one look

Four sentences in the first person, in the voice of the hero. Each word you can change is a slot. Each choice shows what it does. Nothing else needs a control.

> Ayarlar
>
> Adım **Ahmet Test**.
> Görünüm [window] **cihazıma göre** olsun.
> Hisse grafikleri [window] **son 1 yılı** göstersin.
> Portföy tutarlarım **görünsün**.
>
> Hesabım 24 Aralık 2026 tarihinde açıldı. O günden beri **5 yatırım** ekledim, **12 keşke** kaydettim ve **8 hisseyi** izlemeye aldım.
>
> E-posta · Şifre Değiştir · Çıkış Yap
> Hesabı Sil

No cards, no switches, no selects, no save bar, no "unsaved changes" dialog. This also answers "çok sade": the page is not decorated, the words are large and two of them carry a little landscape that shows what they do.

### 9.2 Layout

Two classes in `index.css`, next to `.wish-sm`. The size follows the room, not the window, so it is right in today's shell and in the new one:

```css
.wish-room { container-type: inline-size; }        /* around the four sentences */
.wish-md { font-size: clamp(1.625rem, calc(100cqi / 17.8), 2.5rem); line-height: 1.36; letter-spacing: -0.026em; font-weight: 600; }
@media (max-width: 767px) { .wish-md { line-height: 1.46; } }
```

17.8 is the longest sentence in ems ("Hisse grafikleri … göstersin.", 697 px at 40 px) plus a little. From 463 px of room it stays on one line.

| | Phone | 768 | 1024 | 1280 | 1440 |
| --- | --- | --- | --- | --- | --- |
| Room (`shell.md` 3.1) | 358 | 632 | 888 | 624 | 784 |
| Sentences | 26, 14 px apart | 35, 20 px | 40, 20 px | 35, 20 px | 40, 20 px |
| Closing line | 16 / 24 | 18 / 28, `max-w-[41rem]` | same | same | same |
| Account rows | below, full width | below | below | right, 20 rem | right, 20 rem |

Inside `Page`: `xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-12`. The first account row starts at the height of the first sentence. Each sentence is its own `<p className="wish-md">`.

On a 390 px phone everything ends at 780 px, above the tab bar (788 at 390 × 844), against 1730 px today. At 1440 × 900 at 526, no scrolling. At 1024 × 768 the page scrolls a little.

`h1` "Ayarlar" with `PageHeader`. The second title in today's top bar goes with the new one.

### 9.3 The four sentences

**Adım …** Slot label "Ad". Popover with one field "Ad Soyad" (2–100 characters, the server's rule) and "Kaydet". Enter saves, Escape cancels. "Ad en az 2 karakter olmalıdır." A long name wraps to a second line (`slot-wrap`).

**Görünüm … olsun.** `açık`, `koyu`, `cihazıma göre`. In the slot, before the word, a `SkyWindow` 1.62 em × 0.98 em, radius 12 px (8 px on phones): the app's own picture, `lands="pair"`, under the sky you chose. "Cihazıma göre" is half day, half night. (Your portfolio as land was drawn too: a new account is one flat step. The pair shows what the theme changes, both colours.)
Picker: `PopoverContent className="w-[min(26rem,calc(100vw-1.5rem))]"`, `grid grid-cols-3 gap-2`, three buttons, each a window with `aspect-[31/33]` (123 × 131 px, 106 × 113 on phones) over its name in 15 px: "Açık", "Koyu", "Cihazıma Göre". The chosen one has a 2 px `ring-foreground` ring with a 2 px gap. `role="radiogroup"`, arrow keys. Choosing closes the picker and changes the page at once with the existing circle.

**Hisse grafikleri … göstersin.** `son 1 ayı`, `son 3 ayı`, `son 6 ayı`, `son 1 yılı`, `son 5 yılı`. The window in the slot draws BIST 100 over exactly that range (`useStockHistory`, 6 h cache), in the page's own theme. Picker: `Choices` with a 64 × 36 window on the left of each row and "1 Ay", "3 Ay", "6 Ay", "1 Yıl", "5 Yıl". Unset means 1 year, as on the stock page.

**Portföy tutarlarım ….** `görünsün` / `gizlensin`. Picker: two rows, "Görünsün" and "Gizlensin", on the right the real total from `usePortfolio()`, once plain, once as `₺••••••` (`Masked`). If there is no total, no example: never a made-up amount. Reads and saves through `usePrivacy()`, the one the account menu uses (`shell.md` 5.3).

Saving: every choice is its own small `PUT /users/me`, optimistic. While it runs, the underline of that word draws itself from left to right. If it fails, the word goes back and a line appears under the sentence: "Kaydedilemedi, eski haline döndü." with "Tekrar Dene". No toast when it works; the word has changed, that is the message. A hidden `role="status"` says "Kaydedildi".

"Keşke" is the word Karşılaştır uses for a saved comparison; "senaryo" leaves these pages.

**The closing line.** `text-lg text-muted-foreground`. Date from `createdAt`. Counts: `usePortfolio().totalInvestments`, `useCompareHistory(0, 1).totalScenarios`, `useWatchlist().length`. Each count is a link to its page, `font-semibold text-foreground whitespace-nowrap`. Zero or failed parts are left out and `joinTr` closes the gap. Nothing yet: only the first sentence. This replaces the dates block and "Son Giriş".

### 9.4 The account rows

`<ul>` with hairlines (`divide-y divide-border border-y`), rows 64 px, 15 px, 500:

| Row | Looks like |
| --- | --- |
| E-posta | Label left, address right, `truncate text-muted-foreground select-all`. Not a button. |
| Şifre Değiştir | Whole row is a button, chevron right. Opens 10.2. |
| Çıkış Yap | Whole row, `text-danger`. Spinner in place while it runs. |

Then 16 px of air and, outside the list, "Hesabı Sil": 44 px, 15 px, 500, `text-muted-foreground`, hover `text-danger`. Quiet, last, and not in the way of Çıkış Yap.

### 9.5 What leaves the page

The alarm switch, compact view, experience level, avatar, the "Son Giriş" block, all nine helper texts, `beforeunload` and the sticky bar. The database columns stay and the API keeps accepting them. `compactMode` also goes from `DashboardLayout.tsx:100,475,482`; its spacing becomes the normal one for everybody (`--gutter` in `shell.md` then has one value per width).

### 9.6 States

- Loading: `h1` at once, four bars at the sentences' real heights (44, 72, 78 and 58 % wide), three row bars. No spinner.
- Error: `h1` and `ErrorState` "Ayarlar Alınamadı" with retry.
- Offline while changing: the word returns, with the line above.
- Two quick changes: the last one wins; each word saves only its own field.

---

## 10. Dialogs

Shape, radius, padding and button row come from `shell.md` 7.1: buttons right, side by side, the main one last. Deleting is a decision (358 px on phones, 420 above), changing the password a form (sheet on phones, 448 above).

### 10.1 Hesabı Sil

Shows what will be lost, in figures, instead of asking for a spelling test.

- Title "Hesabı Sil". A ledger that loads when the dialog opens, 44 px rows, label left, count right in 600: "Yatırım 5", "Keşke ve Bağlantısı 12", "İzlenen Hisse 8", "Fiyat Alarmı 3". Zero rows are left out. All zero: "Kayıtlı bir şeyiniz yok; yalnızca hesabınız silinecek." A count that cannot be read is `UnavailableValue`.
- "Bu işlem geri alınamaz." 15 px, 500, `text-danger`.
- "Şifreniz", `PasswordField`, `autoComplete="current-password"`.
- "Vazgeç" (`outline`), "Hesabı Sil" (`variant="destructive"`, `Trash2`). Focus on the password with a fine pointer, on the title on a phone.
- The client sends `confirm: 'HESABIMI SIL'` itself. `api/users/me.go:441` stays as it is. The password is the real check.
- Wrong password: under the field, focus back to it. The second spinner goes.

### 10.2 Şifre Değiştir

- "Kaydedince bütün cihazlarda oturumunuz kapanır; yeni şifrenizle tekrar girersiniz."
- "Mevcut Şifre", "Yeni Şifre", both with the eye. No repeat field: you can look at what you typed. Same line under the new one as in register.
- "Vazgeç", "Şifreyi Değiştir" (`KeyRound`). Then 8.3.

---

## 11. 404

### 11.1 The idea

The page about a mistake uses the product's own sentence for it.

> Keşke **/yok** yerine **Ana Sayfa** yazsaydım.
> 404. Bu adreste sayfa yok.
> [Oraya Git]

The typed address is yours (`slot-a`, plain text). The better one is the gold slot (`slot-b`), a real slot with a picker, already filled with the best guess. One button does it.

### 11.2 The guess: `lib/lost.ts`, with tests

`guessPage(pathname, signedIn): { to, label }`. Lower case with Turkish rules, folded to ASCII, split into parts. In this order:

1. Known words, Turkish and English: `panel, anasayfa, ana-sayfa, home` → Panel or Ana Sayfa; `karsilastir, karsilastirma, compare` → Karşılaştır; `portfoy, portfoyum, yatirimlar, portfolio` → Portföyüm; `izleme, izleme-listem, takip, watchlist` → İzleme Listem; `piyasa, borsa, market` → Piyasa; `alarm, alarmlar, fiyat-alarmlari, alerts` → Fiyat Alarmları; `bildirim, bildirimler, notifications` → Bildirimler; `ayarlar, hesap, hesabim, profil, settings` → Ayarlar; `giris, giris-yap, uye-girisi, login` → Giriş Yap; `kayit, kayit-ol, uye-ol, register` → Hesap Oluştur.
2. `/hisse/X`, `/hisseler/X`, `/stock/X` → the share X in capitals, `/stocks/X`.
3. One or two letters off a known word of at least 4 letters.
4. A bare part of 3–6 letters or digits: `useStockSearch(part)`; if the first result is that very symbol, the word in the slot changes to it.
5. Panel when signed in, otherwise Ana Sayfa.

Picker: `Choices` with the pages of the menu in its order; the share first if there is one.

The address in the sentence is decoded safely and shortened in the middle: 18 characters, 14 on phones ("/portfo…gecmis"), `translate="no"`.

### 11.3 Layout

`<main className="relative isolate flex min-h-dvh flex-col overflow-hidden">`. Exactly one screen tall, nothing blank underneath.

- Logo as on the door: 40 / 40, phones 16 / 12.
- `h1 .wish`, left, `max-w-[11.25em]`, top 124 px (phones 88 px). 80 px at 1440, 38 px at 390. "404. Bu adreste sayfa yok." 18 / 26, 24 px below, `text-foreground/80` (phones 16 / 24, 16 px). Button 24 px below, `size="lg"`, 136 × 48.
- Scene over the whole screen, `useShowcase().pairs[3]`: the gold ridge runs the full width (`tone: 'b'`, `today: 1`); yours (`tone: 'a'`) stands in front and breaks off at 42 % (`cutRidge`). Both with `ends: true`; two far mountains by `farLands`. Plot top .42, on phones .40, floor .16; yours scaled between floor + .04 and floor + .13 so that it always stands a little above the gold where it breaks off. There is no figure and no date here, so its own scale misleads nobody.
- Flag on the cliff: "Yol Burada Bitiyor", 15 px, 500, pole 92 px (phones 13 px, 52 px).
- Sun `[.8, .7]`, phones `[.86, .56]`. No date strip.

Measured: at 1440 × 900 the button ends at 432 and the flag starts at 568; at 390 × 844 326 and 567; at 390 × 664 with `/hisse/THYAO` 326 and 435. Words and land never meet.

Removed: the giant digits, the spring drop, the tilt, `Magnetic`, all icons, the second button.

---

## 12. Motion

One entrance per picture, and it explains something: the days pass, then you see where you stood.

| What | Trigger | Duration, curve |
| --- | --- | --- |
| Sun walks from the first day to today, land is laid under it | data in, door only | `RidgeScene sweep`, 1700 ms, already there |
| Flag rises | `onWalk(reached)`: `reached >= mark`, on edge scenes at .98 | 500 ms `EASE_BRAND`, chip 200 ms later in 240 ms |
| Your line grows from the flag to today | `scaleX = (reached − mark) / (1 − mark)`, written through a ref | until the sun arrives |
| End chips | `reached >= .95` | fade 240 ms |
| Edge scenes | sun reaches the edge, flag rises, sun moves on to rest over the open side | as above |
| Login ↔ register | link | the frame stays, fields fade 180 ms, no page fade. With a wish the picture does not move at all. Otherwise `AuthScene key={kind}`: the new one walks, the old one fades out over it in 240 ms (`near` and `tone` cannot be blended between two pictures) |
| 404 | first sight | land rises 1100 ms, flag at 900 ms, text is there at once |
| Name on the flag | typing | none, it is simply there |
| Slot saving | pending request | `.slot-busy`: underline draws 0 → 100 % in 900 ms, repeats only while pending |
| Picker, dialog | open, close | as they are |

Only `transform` and `opacity`. No `alive` on the door or the 404. Under reduced motion everything stands in its final place, and `.slot-busy` is a half-strength line.

---

## 13. States

| Case | Door | Ayarlar | 404 |
| --- | --- | --- | --- |
| No storage, private window | `pair` | theme works, stays local | normal |
| Last visit 6 days ago, or 6 years | `pair` | | |
| Market closed for a week, fewer than 5 closes | `pair` | | |
| Visit on a Sunday | first close after it; the flag keeps the real date | | |
| Last visit in another year | "Son gelişiniz 9 Eylül 2025." | date with year | |
| Prices went down | "İyi ki …", gold falls away under your line | | |
| Price data missing | sky, headline, full form | window left out, sentence stays | sky, sentence, button |
| Long name | flag truncates at 11 rem | wraps to two lines | |
| Long e-mail | field scrolls | row truncates, selectable | |
| Long address, odd bytes | | | shortened, decoded safely |
| Large sums | chips use `formatCompactCurrency` from ₺100.000.000 | in the picker the full sum, masked when hidden | |
| Hidden amounts on | does not apply before sign-in | the setting itself | |
| Zero, one, forty investments | | "yatırım" stays singular after a number, so any count reads right | |
| 200 % zoom, 320 px | picture at its minimum, page scrolls | sentences wrap between words, slots truncate | same |

---

## 14. What is deleted

- `AuthShell`: rounded inset frame, card, 56 px logo tile, "Ana sayfaya dön", footnote slot, both old headlines, `useWishLands` there.
- `LoginPage`: subtitle, field icons, footnote, expired toast.
- `RegisterPage`: experience select, checklist, disabled button, subtitle, field icons.
- `SettingsPage`: `SettingRow`, all `Card`s, `Toggle`s, `Select`s, avatar, save bar, dirty logic, `beforeunload`, confirm phrase, repeat password.
- `NotFoundPage`: digits, tilt, drop, `Magnetic`, icons, "Giriş Yap".
- `DashboardLayout`: "Hesap Bilgilerim", `compactMode`, its own `handleLogout`.
- `themeStore.hydrateFromProfile` as a call from Ayarlar.

---

## 15. Files

| File | Change |
| --- | --- |
| `layout/AuthShell.tsx` | layout route: frame, scene choice, `Outlet` |
| `components/auth/AuthScene.tsx` | new: the four pictures |
| `components/auth/AuthNotice.tsx`, `PasswordField.tsx` | new |
| `components/scene/Flag.tsx`, `SkyWindow.tsx` | new |
| `components/scene/RidgeChart.tsx`, `RidgeScene.tsx`, `renderer.ts` | exports and one default argument, by their owner (3.1) |
| `components/wish/Choices.tsx` | new, out of `WishHero` |
| `components/wish/SentenceSlot.tsx` | `busy`, truncation, `slot-wrap` |
| `pages/LoginPage.tsx`, `RegisterPage.tsx`, `SettingsPage.tsx`, `NotFoundPage.tsx` | rewritten |
| `App.tsx` | layout route for the two forms, `worldOf` → `auth`, one-time notice |
| `layout/DashboardLayout.tsx` | mark the visit, `useSignOut`, `useSaveTheme`, menu, no compact mode |
| `stores/themeStore.ts`, `index.html` | `chosen`, `adoptTheme`, default (19) |
| `services/api.ts` | stash the e-mail in `forceLogout` |
| `hooks/useSignOut.ts`, `useSaveTheme.ts` | new |
| `ui/input.tsx`, `ui/button.tsx` | 16 px on phones; `h-12` |
| `lib/visit.ts`, `lost.ts`, `auth-picture.ts`, `account.ts` | new, each with a test |
| `lib/next-path.ts`, `ridge.ts`, `format.ts` | `questionFromNext`, `cutRidge`, `formatDayMonth`, tests |
| `index.css` | `:root, .dark`, `.wish-room`, `.wish-md`, `.slot-wrap`, `.slot-busy` |
| `CLAUDE.md` | the flag, the visit rule, "settings are sentences" |

Two lines on other people's pages, to agree with their owners:

- `landing/WishHero.tsx:188`: the `next` link of 3.9 with the sentence on screen. `LandingPage.tsx:343` "Kayıt Ol" → "Hesap Oluştur".
- `pages/SharedScenarioPage.tsx:47`: the same `next` with the shared pair, to `/login`.

Reused as they are: `BrandLogo`, `Button`, `Input`, `Label`, `Popover`, `Dialog`, `PageHeader`, `ErrorState`, `Skeleton`, `UnavailableValue`, `SentenceSlot`, `RidgeScene`, `useShowcase`, `useStockHistory`, `useStockSearch`, `authService`, `userService`. `useComparison`, `lib/ask.ts`, `lib/wish.ts`, `farLands`, `dataLands`. The panel's first day has a ring "Sizin Yolunuz" at the edge of today: the flag's place, so the picture people sign up under goes on inside.

No new dependency, no new endpoint, no migration.

---

## 16. Tests (Vitest, no network)

- `visit`: window bounds at 6, 7, 106, 1826 and 1827 days; mark between 31 and 77 %; Sunday takes the next close; fewer than 5 closes is null; ± 1 % headline edges; malformed and future dates; a throwing storage.
- `auth-picture`: for the sizes in 3.4 the flag's top is at least 16 px under the last line and the sun's disc touches neither a line nor a chip; pole never shorter than 46 px on phones and 54 px above.
- `next-path`: the wish round trip; `symbol` as `a`; `since=36m`, an old `from`, equal symbols, only one side, `//host`, missing `next`.
- `lost`: "/Portföyüm", "/PORTFOY", "/portfoylo", "/hisse/thyao", "/İZLEME", "/%E0%A4%A", "/".
- `ridge`: `cutRidge` leaves the inside untouched and is below the ground outside.
- `account`: `joinTr` with 0, 1, 2 and 3 parts. `format`: `formatDayMonth` across New Year.
- `themeStore`: adopting does nothing after a choice; old stored state; opening Ayarlar changes nothing.

---

## 17. Accept it when

1. 390 × 844 and 390 × 664, both themes: picture, fields and button of Giriş Yap on one screen, no scrolling; nothing overlaps in any of the four pictures.
2. 768 × 1024, 1024 × 768, 1366 × 650, 1440 × 900 and 2560 × 1440: same check.
3. Set `ka-last-seen` to 2026-09-09: "İyi ki O Gün Almamışım" and the flag on that day. To 2026-11-24: "Keşke O Gün Alsaydım". To yesterday: the THYAO and ASELS picture.
4. Sign in, come back with an expired session: the old date is still on the flag.
5. Hero → "Hesap Oluştur" → account → the same comparison opens, without typing it again. The same by way of "Giriş Yap".
6. Dark on this device, light on the account: opening Ayarlar changes nothing. Changing the theme in the header is there after signing in on a second browser that never chose.
7. Sign out from Ayarlar: the old refresh token is refused.
8. Tab order on Giriş Yap: logo, e-mail, password, eye, Şifremi Unuttum, button, link. Password managers fill both forms.
9. VoiceOver reads headline and sentence once and no chip.
10. Reduced motion: every picture is complete in its first frame.
11. Aeroplane mode: the door shows the sky and a working form that says why it cannot sign in; a setting returns to its old word.
12. Delete dialog with 0 and with 40 investments; a wrong password keeps it open.
13. 404 for `/yok`, `/portfoy`, `/hisse/THYAO` and a 200-character address, signed in and out: page exactly one screen tall.
14. `npm run lint && npm run test && npm run build`.

---

## 18. Build order

1. The bugs that need no design: H1, H5, H6, H7, M1, M2, L3, L5 with 3.8. Safe to ship on their own.
2. 3.2–3.4, 3.9 with tests.
3. Frame and forms (4, 6, 7) with the `pair` picture. Already better than today.
4. `Flag`, then `since`, `edge`, `wish`. Then the carried wish from the landing page.
5. `SkyWindow` and Ayarlar.
6. 404.

If time runs out, stop after 4: a door with a working flag is worth more than a fifth page half done.

---

## 19. Risks and open questions

**Risks**

- *"İyi ki" for months.* If the index keeps falling, every returning visitor reads that not buying was right. That is honest and it is the product's other half, but it is worth watching. If it wears off, compare with the day's gold price on alternate visits; the picture does not change.
- *A shared computer.* The next person can see that somebody was here on 9 September. One date, no name. Deleting the account clears it.
- *Scene code in motion.* Two exports, a two-stop date strip, one default argument and one CSS selector are all this needs (3.1). Do not fork the renderer.
- *Two pictures from one flex row.* The land is painted after the text is measured. If fonts arrive late the plot moves once; measure after `document.fonts.ready` and let the land rise only then.
- *Sentences as settings* work for four choices. A fifth or sixth would turn the page into a wall. New switches belong on the page they act on.

**For the owner to decide**

1. *Password reset* needs a mail provider. Until then the app says so before it hurts. It is the single most useful thing to add to this area.
2. *First visit*: follow the device instead of always dark (recommended), or keep dark as the brand's face. One line in `themeStore.ts:97` and one in `index.html:59`.
3. *Alarm switch*: removed here because it does nothing. The other way is to make `evaluateAlerts` honour it, inside the existing function.

---

## 20. Reference frames

In `docs/redesign/tmp/account/frames/`. The land is drawn by the app's own painter with today's tokens and real prices, the rest with the app's font. They settle layout, sizes, copy and proportions.

| File | Shows |
| --- | --- |
| `login-since-1440-light.webp`, `login-since-1440-dark.webp` | coming back, prices down and up |
| `login-wish-1440-light.webp`, `signed-out-1440-light.webp`, `register-1440-dark.webp` | the other pictures |
| `sheet-laptop-1.webp`, `sheet-laptop-2.webp` | 1366 × 650 and 1440 × 790 |
| `sheet-1024.webp`, `sheet-768.webp` | small desktop and tablet |
| `sheet-phone-login.webp` | Giriş Yap at 844 light and dark, 664, 360 × 640 |
| `sheet-phone-wish.webp` | both forms with a wish, 844 and 664 |
| `sheet-phone-other.webp` | Hesap Oluştur, signed out, 404 |
| `settings-1440-light.webp`, `settings-1440-dark.webp`, `settings-picker-1440-dark.webp`, `sheet-settings-mid.webp` | Ayarlar, its theme picker, 1280 / 1024 / 768 |
| `sheet-phone-settings.webp` | Ayarlar on a phone, picker, delete dialog |
| `404-1440-light.webp`, `404-1440-dark.webp` | the wrong address |

Known differences; the text wins: bar and navigation are simplified (no icons), and the rows under a closed 404 or Ayarlar sketch carry no focus or hover states. `frames/` replaces every earlier sketch in the folder above it.

Rules that come from the owner's own notes and not from the task: signing out is red, file and folder names are English (stored notes); buttons keep their natural width and decisions carry an icon (`dev-starter/machine/brain/taste.md`, 21 December).
