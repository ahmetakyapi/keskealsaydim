# Shell: everything that repeats on every page

Sidebar, top bar, tab bar, search, account menu, alarms, buttons, fields, dialogs, menus, toasts, rows, loading, empty and error states, page changes, intro.

**What this is based on.** The stills in `scratchpad/base/`, the source as of 24 December 2026, 19:30, and the specs that existed by then (`account.md`, `dashboard.md`, `landing.md`, the first half of `compare.md`). The app was not run and nothing was built. The shell's own files were unchanged while I worked, so line numbers there are exact. `index.css` and the compare page were being rewritten, so they are cited by name. Paths are relative to `./frontend/src` unless they start with `api/` or `public/`.

**Sketches**, same folder. Layout, sizes and copy count; every figure and price line in them is made up. The land behind the frames is a placeholder.

| File | Shows |
|---|---|
| `shell-1-masaustu.webp` | 1440: light at rest, dark with the search open |
| `shell-2-arama.webp` | the open search: a gain, a loss, a share you own, both themes |
| `shell-3-telefon.webp` | 390: at rest, search empty, search typed, account sheet |
| `shell-4-tablet-ve-menu.webp` | 768 with the rail and a list, account menu |
| `shell-5-kontroller.webp` | buttons, fields, dialog, toasts, empty, error, skeleton |

Where a sketch and this text differ, the text wins.

**Sections:** 1 what is wrong · 2 the search · 3 the frame · 4 sizes · 5 alarms, account, privacy · 6 controls · 7 dialogs, toasts, rows · 8 loading, empty, error · 9 motion · 10 intro · 11 icons · 12 tokens · 13 copy · 14 files and order · 15 checks · 16 with the other specs.

---

## 0. Verdict

| | Score | Why |
|---|---|---|
| Visual | 6.5 | Clean and calm. Also the frame every tidy product has. |
| Hierarchy | 6 | The blue logo tile, the red "2" and the blue initials are louder than the page. |
| Originality | 4.5 | Nothing in the frame belongs to this product. |
| Usability | 4.5 | 464 px of content on a tablet, a 226 px result list on a phone, alarms nobody checks, amounts read wrong. |
| Detail | 4.5 | Dead classes, an off-centre switch, three loading faces for one page, a menu that blinks on every click. |

**Where the eye lands today:** logo tile, red number, blue initials, and the page's name three times (sidebar, bar, title). **Where it should land:** the page's own number or land. The frame should say one thing, the product's name, once.

---

## 1. What is wrong today

### High

| # | What | Where | Fixed in |
|---|---|---|---|
| H1 | **Alarms are not checked.** The page promises "Alarmlar uygulamayı açtığınızda güncel fiyatla denetlenir", but the check runs only inside `GET /api/alerts`, and only two pages ask for it. Open the app on Panel and nothing is checked, however long you stay. | `pages/AlertsPage.tsx:64,130`, `pages/NotificationsPage.tsx:245`, `api/alerts/index.go:290` | 5.1 |
| H2 | **The search is the weakest part of the app.** On a phone the results are as wide as the field, 226 px. The field is 15 px, so iOS zooms the page. After a choice it keeps "THYAO.IS". Clicking elsewhere with an exact symbol typed navigates you away. It answers nothing until you leave the page you are on. | `layout/DashboardLayout.tsx:384`, `SymbolSearch.tsx:98,152-159,214,245` | 2 |
| H3 | **256 px of sidebar on a 768 px screen** leaves 464 px for the page. | `DashboardLayout.tsx:329`, `base/*-768-light.webp` | 3 |
| H4 | **"Tutarları gizle" leaks.** Amounts are blurred, not hidden, and stay in the page. Quantity and buying price stay readable; times the public price that is the hidden amount. Every page does it differently, and the eye on Portföyüm is not saved. | `pages/DashboardPage.tsx:153,163`, `PortfolioPage.tsx:106-108,280,483,509,560`, `portfolio/PortfolioHero.tsx:91,115,183` | 5.3 |
| H5 | **Amounts are read wrong.** "1.250" becomes 1,25. "1.250,50" becomes an error. On Karşılaştır a typed "2.5" is read as 25 (the address bar was fixed there while I wrote). | `pages/PortfolioPage.tsx:622-630,833-836,954-983`, `AlertsPage.tsx:429`, `parseAmount` in `lib/wish.ts` | 6.3 |
| H6 | **The theme picked in the menu is lost.** It is never saved, and opening Ayarlar puts the old one back. | `DashboardLayout.tsx:434`, `stores/themeStore.ts:112-116` | 5.2 |
| H7 | **Every tab change replays a show.** The menu items blink out and in (a delay without a fill mode), the page comes out of a blur and slides 14 px, sections rise one after another for 0.7 s plus up to 0.36 s. On a screen opened ten times a day that is ten seconds of waiting. | `DashboardLayout.tsx:193-195`, `Motion.tsx:51-68`, `.page-stagger` | 9 |
| H8 | **Classes that do nothing.** `bg-success/12` and friends produce no background: 12 is not in Tailwind's opacity scale. `h-13` does not exist, so size `xl` has no height. | `ui/badge.tsx:10-14`, `lib/format.ts` (`changeBadgeClass`), `NotificationsPage.tsx:40-44`, `ui/button.tsx:29` | 6 |
| H9 | **Forms on a phone are small boxes in the middle of the screen**, and the keyboard covers their buttons. | `ui/dialog.tsx:40-46` | 7.1 |

### Medium

| # | What | Where | Fixed in |
|---|---|---|---|
| M1 | Page name three times; the search field starts at x = 350 or 411 depending on the page's name length. | `DashboardLayout.tsx:369-392` | 3.2 |
| M2 | Four things in the phone bar (menu, search, bell, avatar) and no logo. The owner's own rule says the opposite: "telefonda dört düğmeli üst çubuk" is on his rejected list. | `DashboardLayout.tsx:357-466` | 2.1, 3.2 |
| M3 | Bell, Bildirimler and Fiyat Alarmları are three doors to one thing: the only notification ever created is a price alarm. | `api/alerts/index.go:448` | 5.1 |
| M4 | One-of-many choices look four different ways; in dark the chosen pill is darker than its track. The control is 42 or 46 px beside 40 px buttons. | `ui/segmented.tsx:38,52,61`, `SettingsPage.tsx:266-293` | 6.4 |
| M5 | Radius runs backwards: `rounded-lg` is 16 px, `rounded-xl` is 12 px, because only lg, md and sm were redefined. | `tailwind.config.js` | 12 |
| M6 | Field borders are 1.4 : 1 (light) and 1.6 : 1 (dark). You cannot see where a field is. | `--input` | 6.2 |
| M7 | Switch thumb sits 2 px from the left and 4 px from the right. | `ui/toggle.tsx:16-17` | 6.5 |
| M8 | Toasts use another typeface at 13 px, a 24 px high action, and a close circle hanging off the corner. | `ui/toaster.tsx` | 7.4 |
| M9 | One page load shows three faces: "Oturum kontrol ediliyor…", "Sayfa yükleniyor…", then grey boxes in another shape than what comes. Each grey bar shimmers on its own, forever. | `App.tsx:89-104`, `ui/skeleton.tsx`, `.skeleton-shimmer` | 8 |
| M10 | A request that hangs says nothing for up to about 90 seconds (15 s timeout, retried on two levels). Offline, `isLoading` turns false and an empty state appears. | `services/api.ts`, `main.tsx` | 8.5 |
| M11 | Hints do not open on a phone: the tooltip needs a mouse. | `ui/tooltip.tsx`; `PortfolioPage.tsx:205`, `MarketPage.tsx:127`, `AlertsPage.tsx:351` | 7.3 |
| M12 | Back does not bring you back: every path change scrolls to the top. | `App.tsx:167-178` | 9.3 |
| M13 | Installed on an iPhone, the bar lies under the clock. The browser bar has a colour of its own (`#13151a`, real ground `#111113`) and follows the device, not the theme. The installed app opens the landing page with its intro every time. | `index.html`, `public/site.webmanifest`, `DashboardLayout.tsx:356` | 3.7 |
| M14 | Two grammars for one fact: "+%6,31" in tiles, "↗ %6,31" in lists. A falling month line stands beside a green total without a label. | `ui/value.tsx:83-112`, `ui/symbol-row.tsx:44-49,85` | 7.5 |
| M15 | The two-letter tile repeats the ticker beside it ("IS" next to "ISCTR") and takes the place where the month could be. Phones never see the month. | `ui/symbol-mark.tsx`, `ui/symbol-row.tsx:76,85` | 7.5 |
| M16 | Blue everywhere: initials, switches, theme tiles, badges, check marks, progress bars, selected text. The rule is main button and focus only. | `text-primary` in 13 places, `bg-primary` in 15 | 6, 7 |
| M17 | Bars are half transparent and blurred, so the land smears through them. The owner asked for "net". | `backdrop-blur` in `DashboardLayout.tsx:301,356,491`, `LandingPage.tsx:114`, `ui/dialog.tsx:18` | 3, 7 |
| M18 | "Güncelleme: 3 dakika önce" on four pages, whether or not anything is wrong. | `lib/format.ts:284`, four pages | 5.4 |
| M19 | "Kompakt Mod" promises tighter cards and tables, changes only the page's padding. | `DashboardLayout.tsx:100,475,482` | 5.2 |
| M20 | The intro draws invented prices in the old thin-line style and says "Aldığın" while the app says "siz". It delays the first screen by about 2.5 s. | `fx/Preloader.tsx:26-61` | 10 |

### Low

Copy casing (13) · "Şişe Cam" in search, "Şişecam" elsewhere (`SymbolSearch.tsx:288` prints the raw name) · two spinners in one button when the caller adds its own · button grows when the spinner appears (`ui/button.tsx:74`) · `ErrorBoundary` draws its own buttons · 6 px scrollbars that are hard to grab · raw symbols ("THYAO.IS") in `StockDetailPage.tsx:186` toasts · "Hesap Bilgilerim" leads to the same page as "Ayarlar".

---

## 2. The one idea: Keşke Araması

**The product's name is its search field.**

At rest the bar shows one thing, the same on every page:

> **Keşke Alsaydım**

Start a search and the name opens between its two words. The share goes in, and the name becomes the question:

> **Keşke Aselsan Alsaydım**

And it answers before you choose anything:

> 1 ay önce ₺10.000 ile Aselsan alsaydınız
> **bugün ₺11.641 olurdu.**

with the last month beside it as gold land, standing on the line of the money you would have put in. Move to the next row: the word, the sentence and the land change. If you own the share, the land is your ink colour and the sentence is "Portföyünüzde 120 adet Türk Hava Yolları var, bugün ₺40.830 ediyor."

**Why it can only be ours.** Any product can have a search field. Only one is called by a sentence with a gap in it.

**What it is not.** Not a permanent sentence in the bar. Panel, Karşılaştır, Portföyüm and İzleme Listem now each open with such a sentence of their own; the bar stays quiet beside them and only speaks while you search.

### 2.1 At rest

| | Phone (<768) | 768–1279 | ≥1280 |
|---|---|---|---|
| Logo tile | 32 px at x 16 | 32 px at x 28 (its centre is the axis of the menu icons, x 44) | same |
| Name | 17 / 600 from x 60 (16 px below 375) | 17 / 600 from x 72 (the menu labels' edge) | same |
| Way into search | 20 px magnifier, 9 px after the name | quiet field, 28 px after the name | quiet field, left edge = content's left edge, x 256 |
| Right | initials | initials | initials |

The quiet field: `h-9 rounded-md bg-muted px-3 text-sm text-muted-foreground hover:bg-accent`, natural width (about 171 px): 18 px magnifier, "Hisse ara", then "Ctrl K" or "⌘K" in 13 px. The key hint only with `(hover: hover) and (pointer: fine)`. No box around the key.

Name class: `text-[1.0625rem] font-semibold tracking-[-0.02em]`.

On a phone, **name and magnifier together are the search button** (at least 44 px high). Logo, one button, nothing else in the bar.

### 2.2 The blank

One real input, always mounted, between the two words. That is what lets iOS open the keyboard on the first tap. The quiet field, and on a phone the name with its magnifier, are plain `<label htmlFor>` for it.

```tsx
<div className="relative flex items-center" data-open={open || undefined}>
  <Link to="/dashboard" aria-label="Panel" className="absolute …" />        {/* 2.6 */}
  <LogoMark />
  <label htmlFor={id} className="…">                                        {/* from 768 only while open */}
    <span>Keşke</span>
    <span className={cn('relative inline-grid', open ? 'mx-2' : 'mx-[0.125rem]')}>
      <span aria-hidden className="invisible whitespace-pre [grid-area:1/1]">{query}{rest}</span>
      <span aria-hidden className="pointer-events-none whitespace-pre truncate [grid-area:1/1]">
        <span className="invisible">{query}</span><span className="text-muted-foreground">{rest}</span>
      </span>
      <input id={id} role="combobox" aria-label="Hisse ara" className="w-full min-w-0 bg-transparent [grid-area:1/1]" … />
      <span aria-hidden className="absolute inset-x-0 -bottom-[7px] h-0.5 origin-left bg-line-b" />
    </span>
    <motion.span layout="position" layoutDependency={open}>Alsaydım</motion.span>
  </label>
</div>
```

- The first span sets the width, so the blank is exactly as wide as the word. No JavaScript measuring.
- At rest the grid is 1 px wide with `opacity-0`, never `display: none`.
- `rest` is the grey completion: the active row's name after what you typed. It appears only when the name or symbol *starts* with the query, compared letter by letter with Turkish folding. `foldTurkish` trims its input; write `completionOf(name, query)` that does not, or "as " would complete to "lsan". ArrowRight at the end of the text accepts it.
- Nothing typed: the whole active name is grey and the caret stands before it.
- `font-size` is at least 16 px at every width. `autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"`.
- Underline 2 px, `bg-line-b`; `bg-line-a` when you own the active share.
- Phone: the blank gets 137 px at 390, 122 at 375, 114 at 360. Longer text scrolls inside the input and the completion is cut with an ellipsis. Below 345 px "Alsaydım" is hidden while open.

### 2.3 Open

**From 768.** A sheet from the top left corner, behind the name: `absolute left-3 top-2 w-[min(40rem,calc(100vw-1.5rem))] max-h-[min(40rem,calc(100dvh-1.5rem))] rounded-2xl border border-border bg-popover shadow-float`. The name stays exactly where it was. The page is not dimmed: this is a glance, not a dialog. A click outside closes it.

**Phone.** A full layer from under the bar to the bottom of the screen: `fixed inset-x-0 bottom-0 top-[var(--chrome-h)] z-40 bg-background`. The bar stays; the initials cross-fade to an X in the same 44 px place (`aria-label="Aramayı Kapat"`). The page behind is `inert` and does not scroll. List: `pb-[var(--kb,0px)]`, where `--kb` is the keyboard height from `visualViewport` (iOS does not shrink the page).

While open the bar itself moves to `z-search` (3.8): it is its own stacking context, and the layer inside it would otherwise lie under the tab bar.

**Back closes it.** Opening pushes `#ara` with `state: { ara: true }`. X, Escape and a click outside call `navigate(-1)`; choosing a share uses `navigate(to, { replace: true })`, so Back from the share returns to the page you came from. Loaded directly with `#ara`: replace instead of going back.

**Order inside:** the name with the blank (56 px, on a phone it is the bar itself), hairline, the answer, hairline, the list.

### 2.4 The answer

Fixed height, so the list never moves: 148 px, phone 152 px. Padding 20 px, phone 16 px.

| | From 768 | Phone |
|---|---|---|
| Condition | 15 / 22, 400, `text-muted-foreground` | same |
| **Result** | **26 / 32, 600** (`text-2xl`), directly under it | **24 / 30, 600** |
| Picture | right, 236 × 116, centred in the height | right of the button, the remaining width up to 168, 68 high |
| Button | outline, bottom left, 40 px | outline, bottom left, 44 px |

The result is the loudest thing in the layer and always ink. Green and red stay in the list.

**Sentences**: `monthAnswer` in `lib/wish.ts`, the file every wish sentence of the app now comes from. Pure and tested:

```ts
export interface MonthAnswer { lead: string; result: string; tone: 'a' | 'b' }
export function monthAnswer(input: {
  symbol: string; name: string; month?: number[]; currency?: string;
  held?: { quantity: number; value: number; stale: boolean }; hidden: boolean; short: boolean;
}): MonthAnswer;
```

| Case | Condition | Result |
|---|---|---|
| Not owned, lira | 1 ay önce ₺10.000 ile Aselsan alsaydınız | bugün ₺11.641 olurdu. |
| Not owned, other currency | 1 ay önce $1.000 ile Apple alsaydınız | bugün $1.042 olurdu. |
| Owned | Portföyünüzde 120 adet Türk Hava Yolları var, | bugün ₺40.830 ediyor. |
| Owned, amounts hidden | Portföyünüzde | Türk Hava Yolları var. |
| Owned, price missing | Portföyünüzde 120 adet Türk Hava Yolları var, | bugünkü değeri alınamadı. |
| Index, currency, gold, silver, oil, or unknown currency | BIST 100 son 1 ayda | %4,20 arttı. / %4,20 geriledi. / yerinde saydı. |
| No month | Aselsan | son 1 ay verisi alınamadı. |

- `10000 × last ÷ first` of the month's closes, whole units. Never convert: a dollar share is answered in dollars, because the month comes without dates and so without the day's exchange rate. Lira against anything else is Karşılaştır's job, and the button leads there.
- Currency, first that answers: market overview quote, the holding, the watchlist item, `.IS` → TRY, exchange NASDAQ/NYSE → USD. Otherwise the percent form.
- Names: `companyName` for shares, `assetName` for the rest ("Altın", not "GC=F"). `short` (phone): names over 16 letters give way to the symbol inside the sentence.
- "yerinde saydı" within ± 0,05 %.

**Picture:** `LandStrip` (2.9). It stands on the money: above the line is what the month brought, the dip below is what it would have cost. Same scale for all rows in the list, so moving down the list compares them by eye.

**Button.** One, with `PathsIcon` (11). It names the comparison instead of "karşılaştır":

- you own something else: **THYAO Yerine ASELS**, **THYAO Yerine Altın** (your largest position against this one) → `/compare?a=THYAO.IS&b=ASELS.IS`
- you own this one, or nothing: **Karşılaştır** → `/compare?a=<this>`; Karşılaştır fills in gold itself (compare 4.3)

### 2.5 The list

Nothing typed, groups in this order, each at most 4, no share twice:

1. **Son Baktıklarınız** (this browser, `ka-recent`, last 6, cleared on sign-out)
2. **İzledikleriniz**
3. **Portföyünüzde**
4. only if all three are empty: **Öne Çıkanlar**, eight rows from the list the wish picker already uses: gold, dollar, BIST 100, then the shares (`REFUGES` and `QUICK` in `SentenceSlot.tsx`; move both to `lib/symbols.ts`)

Typed, from the first letter: matches from what the browser already knows (recent, watchlist, holdings, the 43 market quotes, `COMPANIES`) appear at once, ranked symbol start → word start → anywhere. From two letters the server's results are **added below**; rows never change place while you read. No group title.

Row: 56 px, phone 64 px. `LandMark` (7.5) · symbol 16 / 600 · `companyName()` 13 px muted · month's change, signed, 15 / 500, right. Head line 36 px, phone 40: group title left, "Son 1 Ay" right, 13 px muted. Active row: `bg-accent rounded-lg`, 8 px inset. No exchange chip.

A tap on a row opens the share.

### 2.6 Keyboard, pointer, screen reader

| Input | Does |
|---|---|
| Click or tap on the field or name, Ctrl/⌘ K, `/` | Opens. `/` not while typing somewhere. Read `event.key`. |
| Tab onto it | Only focus, with a ring around the field. Typing or ArrowDown opens. |
| ↑ ↓ | Active row, wraps round. First row is active from the start. |
| Enter | Opens the share. Before results are there: waits, then takes the exact match or the first. |
| Ctrl/⌘ Enter | The button's comparison. |
| Escape | First clears the text, then closes, focus returns. |
| Leaving the field | Never commits anything. |

- After going to a share the field is empty again.
- `role="combobox"` with `aria-expanded`, `aria-controls`, `aria-activedescendant`; `role="listbox"` with `role="group"` + `aria-labelledby`; options carry the full text "ASELS, Aselsan, son 1 ayda +%16,41".
- One polite live line, 600 ms after the last change: "Aselsan. 1 ay önce ₺10.000 ile alsaydınız bugün ₺11.641 olurdu. 4 sonuç."
- Logo tile and, from 768 while closed, the name are the way home; the words are the label.

### 2.7 Motion

| What | How |
|---|---|
| Quiet field, magnifier | fade out 90 ms |
| "Alsaydım" moves aside | 240 ms `cubic-bezier(.65,0,.35,1)`, only on open and close, never while typing |
| Underline | `scaleX` 0 → 1 from the left, same 240 ms |
| Sheet | opacity in 120 ms, scale .98 → 1 in 200 ms from the top left; closes in 140 ms |
| Phone layer | opacity 120 ms, no slide; content is there at once |
| Land and result, new active row | land blends 280 ms, text changes at once |
| Reduced motion | opacity only, 150 / 100 ms |

This is the explanation of the idea: you see your word step into the product's name.

### 2.8 States

| State | Shows |
|---|---|
| First 300 ms of a server search | nothing changes, local matches stand |
| Longer | three quiet rows with true geometry below the local matches |
| Nothing found | "“xyz” bulunamadı. Sembolü ya da şirket adını yazın." No answer strip. |
| Search failed | local matches stay; under them "Arama şu anda yapılamıyor." and "Tekrar Dene" |
| Month not there yet | sentence area keeps its height, flat line; then the land rises |
| New account | "Öne Çıkanlar" |

### 2.9 Parts and data

- New `components/search/WishSearch.tsx`; new `hooks/useSymbolCombobox.ts` with all the keyboard and matching logic, also used by `SymbolSearch`; new `lib/search-groups.ts` (groups, ranking, `completionOf`), `lib/recent-symbols.ts`; `monthAnswer` in `lib/wish.ts`.
- **Months: ask once.** `useSparks` keys its cache by the whole list, so every letter typed would be a new request, on our server and at the price source. Look for each symbol's month in all cached `['sparks', …]` answers first and ask only for the missing ones, 250 ms after the last letter.
- Other data that exists: `useStockSearch`, `useWatchlist`, `usePortfolio`, `useMarketOverview`. Mounted when the search opens, not before.
- **Asks to the scene owner for `LandStrip`:** `surface` also `'--popover'`; `tone?: 'a' | 'b'` (default `b`; `a` paints the same land in `palette.a`); `morph?: number` in ms (default 0; blend heights with `blendRidge`). Landing also asks for `delay`. Values go in as ratios to the first close, `level` 0, `extent` shared by all rows with a span of at least 8 %. *Until then:* `LandMark` at 236 × 116.
- `SymbolSearch` stays the field inside forms and pickers. Same hook, same row, 16 px text on phones, shows `displaySymbol` after a choice, list at least 20 rem wide. It keeps committing an exactly typed symbol on blur, because in a form that is what people expect.

---

## 3. The frame

### 3.1 Four numbers every page can rely on

```css
:root { --bar-h: 3.5rem; --tab-h: calc(3.5rem + env(safe-area-inset-bottom)); --nav-w: 0px; --gutter: 1rem;
        --chrome-h: calc(var(--bar-h) + env(safe-area-inset-top)); }
@media (min-width: 768px)  { :root { --bar-h: 4rem; --tab-h: 0px; --nav-w: 5.5rem; --gutter: 1.5rem; } }
@media (min-width: 1280px) { :root { --nav-w: 14rem; --gutter: 2rem; } }
```

`--chrome-h` replaces the fixed 65 px. The bar's hairline lies inside its height.

```tsx
<div className="min-h-dvh bg-background">
  <SkipLink />
  <TopBar />                                                      {/* sticky top-0 z-30 */}
  <div className="md:grid md:grid-cols-[var(--nav-w)_minmax(0,1fr)]">
    <SideNav />                                                   {/* max-md:hidden, sticky */}
    <main id="main-content">{children}</main>                     {/* no padding here */}
  </div>
  <TabBar />                                                      {/* md:hidden, fixed */}
</div>
```

| Viewport | Navigation | Page area | Content today → new |
|---|---|---|---|
| 390 | tab bar | 390 | 358 → 358 |
| 768 | rail 88 | 680 | **464 → 632** |
| 1024 | rail 88 | 936 | **704 → 888** |
| 1280 | sidebar 224 | 1056 | 960 → 992 |
| 1440 | sidebar 224 | 1216 | 1120 → 1152 |
| 1920 | sidebar 224 | 1696 | 1280 → 1280 |

At 1024 a page now has 888 px. "Side by side only at `xl`" can become `lg` where both halves work at 432 px; decide per page.

### 3.2 Top bar, `layout/Bar.tsx` and `layout/TopBar.tsx`

`Bar` is the element every page shares: `sticky top-0 z-30 h-[var(--chrome-h)] pt-[env(safe-area-inset-top)] bg-background`, hairline at the bottom. **Solid. No blur, no transparency.** From 768 the hairline is always there; on a phone it appears with the first 4 px of scroll (160 ms).

`TopBar` = `Bar` + `WishSearch` + `AccountMenu`. Nothing else: no page title, no bell, no menu button.

### 3.3 Side navigation, `layout/SideNav.tsx`

One list, two shapes. `sticky top-[var(--chrome-h)] h-[calc(100dvh-var(--chrome-h))] w-[var(--nav-w)] border-r border-border`.

| | Rail, 768–1279 | Sidebar, ≥1280 |
|---|---|---|
| First item | 12 px under the bar | 16 px under the bar |
| Item | 72 × 60, icon 24 over label 13 / 500, 4 px apart | 200 × 44 at x 12, icon 22 centred at x 44, label 15 / 500 from x 72 |
| Labels | Panel · Karşılaştır · Portföy · İzleme · Piyasa · Alarmlar | Panel · Karşılaştır · Portföyüm · İzleme Listem · Piyasa · Fiyat Alarmları |
| Resting | `text-muted-foreground`, hover `bg-accent/60 text-foreground rounded-lg` | same |
| Active | `text-foreground font-semibold` | same |

**One marker everywhere:** a 2 px ink line that lies on the hairline between navigation and page. 40 px tall in the rail, 32 px in the sidebar, 40 px wide on the tab bar's top edge. It glides 240 ms `cubic-bezier(.65,0,.35,1)`. Because all items are equally high it needs no measuring: `translateY(calc(var(--i) * 100%))` on a box as high as an item. On a page outside the list (Ayarlar, a share) it fades out.

At the foot: the session mark (5.4).

**Deleted:** collapse button and its state, phone drawer, menu button, logo row, account row, tooltips on items, the grey pill, the scaling icon, the entrance.

### 3.4 Phone tab bar, `layout/TabBar.tsx`

`fixed inset-x-0 bottom-0 z-30 h-[var(--tab-h)] pb-[env(safe-area-inset-bottom)] border-t border-border bg-background`. Five tabs as today: Panel, Portföy, Karşılaştır, İzleme, Piyasa. 56 px, icon 24, label 13 / 500. Active: ink, 600, and the line on the top edge. Pressed: `opacity-60`, no scaling.

- Tapping the active tab scrolls to the top.
- With `interactive-widget=resizes-content` (3.7) Android would lift the bar above the keyboard. Hide it while a text field has focus: `body:has(:is(input:not([type=checkbox],[type=radio]),textarea):focus) .tab-bar { visibility: hidden }` under `(pointer: coarse)`.
- Fiyat Alarmları and Ayarlar live behind the initials (5.2).

### 3.5 `Page`, `layout/Page.tsx`

Replaces `PageTransition`, the padding on `<main>`, `max-w-7xl` and every page's own `<div className="space-y-5">`.

```tsx
<Page>                          {/* children sit in the middle column */}
<Page flush>                    {/* no space above: the first thing touches the bar */}
<Page flush="phone">            {/* the same, below 768 only */}
  <section data-bleed="all">    {/* this child spans the whole page area */}
  <section data-bleed="phone">  {/* the same, below 768 only */}
```

```css
.page { display: grid; align-content: start; row-gap: 1.5rem; padding-block: 1.5rem calc(var(--tab-h) + 2.5rem);
        grid-template-columns: minmax(var(--gutter),1fr) minmax(0,80rem) minmax(var(--gutter),1fr); }
.page > * { grid-column: 2; min-width: 0; }
.page > [data-bleed='all'] { grid-column: 1 / -1; }
.page[data-flush='all'] { padding-top: 0; }
@media (max-width: 767px) {
  .page > [data-bleed='phone'] { grid-column: 1 / -1; }
  .page[data-flush='phone'] { padding-top: 0; }
}
@media (min-width: 1280px) { .page { row-gap: 2rem; padding-block: 2rem 4rem; } }
```

It also moves the focus to the page's `h1` (9.3).

**For the dashboard spec:** this takes the place of its section 4.1. `--main-pad` is `--gutter`; the negative margins, `EDGE_TO_EDGE` and `still` are not needed; the hero is `<section data-bleed="all">` in `<Page flush>`. Its numbers with the new page area (`today = 1 − (inset + ladder) / W`):

| Viewport | W | inset | `today` | land |
|---|---|---|---|---|
| 390 | 390 | 16 | .595 | 232 |
| 768 | 680 | 24 | .718 | 488 |
| 1024 | 936 | 24 | .774 | 724 |
| 1366 | 1142 | 32 | .807 | 922 |
| 1440 | 1216 | 32 | .819 | 996 |
| 1920 | 1696 | 208 | .767 | 1300 |

Hero height: `calc(100svh − var(--chrome-h) − var(--tab-h) − 3.5rem)` inside its clamp, so the next title still shows.

**For the compare page:** `.bleed-phone` in `index.css` becomes `data-bleed="phone"` in `<Page flush="phone">`; keep only its border and radius rules, its margins would count twice. Its content widths grow from 464 / 704 / 960 / 1120 to 632 / 888 / 992 / 1152. Its scene still changes layout at 1280.

### 3.6 `PageHeader`

Title as plain text (`SplitText` goes), `h1 tabIndex={-1}`, 26 px phone, 32 px from 640. Actions keep their words on phones: "Yeni Alarm" with its icon is 134 px and fits beside "Fiyat Alarmları". If a pair does not fit, the actions go under the title.

### 3.7 Safe areas and the installed app

- `index.html` viewport: add `interactive-widget=resizes-content`.
- `applyTheme` writes the real `--background` into both `theme-color` tags. Today they follow the device, not the choice.
- `site.webmanifest`: `"id": "/"` (keeps existing installs the same app), `"start_url": "/dashboard"`, colours `#111113`.
- `html { -webkit-tap-highlight-color: transparent }`: every control here has its own pressed look.

### 3.8 What lies over what

| 30 | bars | 60 | menus, popovers, hints |
|---|---|---|---|
| 40 | search | 70 | toasts |
| 50 | scrim | 80 | skip link |
| 51 | dialogs, sheets | 90 | top line |

As `zIndex` names in `tailwind.config.js` (`z-bar`, `z-search`, `z-scrim`, `z-modal`, `z-menu`, `z-toast`, `z-skip`, `z-top`). No bare numbers in components.

### 3.9 The other headers

| Page | Header |
|---|---|
| Landing | `Bar` with its own links (landing 5). Over the first sky it has no ground and no hairline; both come in 160 ms after 8 px. Never blurred. Phone menu's top row uses `h-[var(--bar-h)]`, so 56 px. |
| Shared result | `Bar` with the logo and the quiet button it already has, "Giriş Yap" or "Panele Git" (its own 64 px header at `SharedScenarioPage.tsx:41` goes). |
| Giriş Yap, Hesap Oluştur, 404 | No bar. The logo stands on the picture (account 4 and 11). Please put the phone tile at 16 / 12, not 16 / 14: then it does not jump when you enter the app. |

`BrandLogo` gets `size="bar"`: 32 px tile, 17 px name.

---

## 4. One set of sizes

| | Phone | From 768 |
|---|---|---|
| **Control height**: buttons, fields, segmented, sort | 44 | 40 |
| Large control: landing, sign-in, the one action of an empty page | 48 | 48 |
| List row | 64 | 56 |
| Menu row | 52 in a sheet, 44 in a menu | 40 |
| Smallest target | 44 | 36 |
| Text | 13 labels · 15 running text and controls · 16 a row's symbol, fields on phones · 21 / 600 titles of sections, dialogs, states · 26 / 600 page title | same, page title 32 |
| Space | 4 · 8 · 12 · 16 · 20 · 24 · 32 | same |

A control that looks smaller than 44 px gets its target from `.hit::after { content: ''; position: absolute; inset: 50% auto auto 50%; width: max(100%, 2.75rem); height: max(100%, 2.75rem); translate: -50% -50% }`.

---

## 5. Alarms, account, privacy, session

### 5.1 Alarms are one thing

- **`hooks/useAlarmWatch.ts`**, called once in the shell: mounts `useAlerts()` with `refetchOnWindowFocus: true` and a refetch every 2 minutes, only while at least one alarm is `ACTIVE`. The two alarm pages keep their own 60 s. Now "uygulamayı açtığınızda denetlenir" is true.
- When an answer comes with `triggeredCount > 0`: refresh the profile and the notifications, and show a toast. One: "GARAN ₺140,00 üstüne çıktı." or "… altına indi." Several: "3 alarmınız çaldı." Action "Göster" → `/notifications`. The fired ones are the newest `triggeredCount` by `triggeredAt`. Announce each answer once (`dataUpdatedAt`).
- **No bell in the bar, no red number.** The menu item carries an 8 px ink dot when something is new, `aria-label="Fiyat Alarmları, 2 yeni"`. On a phone the dot sits on the initials with a 2 px ring of the background. New means `unreadNotifications > 0`.
- The item is active on `/alerts` and `/notifications`. It leads to `/notifications` when something is new, else to `/alerts`. The two pages are two halves of one, [Bekleyen | Çalan], as the alarms sketches already show.

### 5.2 Account menu, `layout/AccountMenu.tsx`

One entry at every width: the initials, 32 px in a 44 px target, `bg-muted text-foreground text-xs font-semibold`, no ring, no blue.

**From 768**, menu 288 px, `rounded-xl p-4`, right edge under the initials:

1. Name 15 / 600, e-mail 13 muted, both truncated
2. hairline · `Segmented` **Açık · Koyu · Cihaz** · "Tutarları Gizle" with the small switch
3. hairline · **Ayarlar** · **Çıkış Yap** in `text-danger`, icons 18 px, rows 40 px

**Phone**, a sheet from the bottom (7.1): initials 44 px with name and e-mail; "Fiyat Alarmları" with "2 Yeni" and a chevron; "Ayarlar" with a chevron; hairline; "Görünüm" with the segmented control; "Tutarları Gizle" with the switch; hairline; "Çıkış Yap" in `text-danger`.

It is a dialog, not `role="menu"`: it holds a radio group and a switch.

- **Theme.** `useSaveTheme` and the rule in account 3.8: a device that has chosen keeps its choice; the account's value only starts a new device. One label everywhere: "Cihaz" in a control, "Cihazıma Göre" in the settings sentence, never "Sistem".
- **Sign-out.** `useSignOut` from account 3.8, plus clearing `ka-recent`. The visit mark (account 3.2) lives in this layout too.
- Gone: "Hesap Bilgilerim", "Bildirimler", Kompakt Mod.

### 5.3 Hidden amounts, `components/ui/masked.tsx`

- One truth: `settings.showPortfolioValue`. `usePrivacy()` returns `{ hidden, toggle }`, saves at once and puts the value back on failure. The eye on Portföyüm, the switch in the menu and the sentence in Ayarlar all use it.
- Until the profile arrives, use the last known value from `localStorage` (`ka-hide`), so amounts never flash up.
- **Masked, never blurred:** `₺••••••`, always six dots whatever the amount, `role="img" aria-label="Gizli"`. The number is not in the DOM, not in a `title`, not in a chart label or `aria-valuetext`.
- Hide everything the amount can be worked out from: value, cost, gain in money, **quantity, buying price**. Percentages, public prices, weights and the land stay.
- Karşılaştır is not affected: its amount is an example.

### 5.4 The session mark, `layout/SessionMark.tsx`

At the foot of the navigation: a 44 px horizon line and a 9 px sun in `--line-b`. The sun stands where the trading day stands, 10.00 left, 18.10 right. Closed: no sun, only the line. Beside it (under it in the rail) "BIST Açık" or "BIST Kapalı", 13 px muted.

It measures something, it belongs to this product, and it lets four "Güncelleme: …" lines and two badges go. On phones the same mark stands in Piyasa's header. `sessionShare(now)` joins the dashboard's `lib/session.ts`; time in Istanbul, tested on Saturday, 09.59, 18.11 and 22.30 UTC. The server's clock does not know holidays (`bistSessionState` in `api/market/overview.go`), so add the seven fixed ones here: 1 Ocak, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos, 29 Ekim. The two religious ones move every year; until they are in, the mark is wrong on those days.

**Freshness is said only when it is wrong** (8.5). Build this last; if time is short, leave it out.

---

## 6. Controls

### 6.1 `Button`

| Size | Height | Padding | Text | Use |
|---|---|---|---|---|
| `default` | control height | 16 | 15 / 500 | everything |
| `lg` | 48 | 24 | 16 / 500 | landing, sign-in, the one action of an empty page |
| `sm` | 36, target 44 | 12 | 15 / 500 | inside a row |
| `icon` | control height, square | | 20 px icon | with `aria-label` |
| `icon-sm` | 36, target 44 | | 18 px icon | inside a row |

Radius 12, gap 8, icon 16.

| Variant | Look |
|---|---|
| `default` | `bg-action text-action-foreground hover:bg-action-hover`. One per screen. |
| `outline` | `border border-input hover:bg-accent` |
| `ghost` | `hover:bg-accent` |
| `destructive` | `bg-destructive text-destructive-foreground hover:bg-destructive/90` |
| `link` | `text-foreground underline underline-offset-4 decoration-input hover:decoration-foreground`, not blue |

Deleted: `secondary`, `subtle`, `success` (no use), size `xl` (use `lg`; `account.md` says `size="xl"`, same 48 px).

- **Natural width.** A button does not stretch over its panel, it sits right in a dialog and left under text. The owner rejected a panel-wide button on 21 December. Only exception: a single-column form on a phone, where it lines up with the fields.
- Buttons that decide something carry an icon ("ikonsuz hali sığ durur").
- Pressed: scale .97 (icons .92, wider than 240 px .98), 100 ms down, 220 ms back. Not under reduced motion.
- **Loading keeps the width.** Children get `opacity-0` (still read aloud), a 16 px ring turns in the middle. After 100 ms, at least 500 ms (`hooks/useDelayedFlag.ts`). Sets `aria-busy` and `aria-disabled` and ignores clicks; never `disabled`, which throws the focus away. Remove the callers' own spinners.
- Disabled: 45 % opacity, default cursor. If there is a reason, keep it focusable (`aria-disabled`) and say the reason next to it.
- `hoverOnlyWhenSupported: true` in `tailwind.config.js`, so a tap leaves no hover behind.

### 6.2 Fields

One class `.field`, used by `Input`, `NumberField`, `SymbolSearch`, `Select`, `Textarea`:

`h-11 md:h-10 w-full rounded-lg border border-field bg-background px-3 text-base md:text-sm`

- **`--field`** (12) gives the border 3 : 1 and more. `--input` stays for the outline button.
- Focus: one 2 px line in `--ring` on the edge itself, no gap, no glow: `border-ring shadow-[0_0_0_1px_hsl(var(--ring))]`. Today it is a border, a gap and a ring.
- Error: the same in `--danger`, under it a 16 px icon and 13 px text, "Fiyatı 312,40 gibi yazın." Says what to do. After submit or on leaving the field, never while typing the first time; clears as soon as it is right.
- Label above, 15 / 500, 8 px. Unit inside at the right, muted: "adet", "₺".
- `size="lg"`: 48 px, 16 px text at every width. Sign-in, password and delete-account forms.
- Autofill: `input:-webkit-autofill { -webkit-text-fill-color: hsl(var(--foreground)); box-shadow: 0 0 0 100px hsl(var(--background)) inset }`, otherwise the dark sign-in turns pale blue.

### 6.3 `NumberField` and one `parseAmount`

`parseAmount` in `lib/wish.ts` is a good start and has tests. Move it to `lib/format.ts` beside a new `formatForInput`, give it the rules below, re-export it from `lib/wish.ts`, and use it for every amount in the app.

`NumberField`: `inputMode="decimal"`, value as number, text kept as typed. On leaving the field it is written properly: "1250,5" → "1.250,5".

| Typed | Read as | Why |
|---|---|---|
| `1.250` | 1250 | dots in groups of three |
| `1.250,50` | 1250.5 | |
| `1,250` | 1.25 | a comma is always the decimal sign |
| `1250,5`, `1250.5` | 1250.5 | one dot, not a group: a decimal point (English keyboards) |
| `0.125` | 0.125 | a leading zero is never a thousand |
| `312.4` | 312.4 | |
| `1.2.5`, `1,2,3`, `abc`, empty | invalid | message, never a guess |
| `₺ 1.250`, ` 1 250 ` | 1250 | signs and spaces ignored |

`formatForInput(1250.5)` → `"1.250,5"`. Replaces every `replace(',', '.')` and every `String(number)` that fills a field. Every row above is a test.

### 6.4 `Segmented`

One look for every one-of-many choice. Outer height = control height, `rounded-lg bg-muted p-[3px]`, no border. Items `rounded-[9px] px-3.5`, 15 / 500, muted; chosen `text-foreground` on **`--thumb`**, in light with a 1 px border. The pill glides 200 ms, no spring. `role="radiogroup"`, arrow keys. Five or more options on a phone: 13 px, never a hidden scroll. Optional icon.

`look="bare"` for use on a scene, as the dashboard asks: no ground, 15 px, 20 px apart, idle `text-foreground/70`, active 600 with a 2 px ink line that glides.

### 6.5 The rest

- **`Toggle`:** 48 × 26 with a 22 px thumb, `sm` 36 × 20 with 16. Margin 2 px on both sides. On `bg-action`, off `bg-field`, thumb `bg-action-foreground`. The label is part of the target.
- **`Badge`:** `bg-muted text-foreground`, 22 px, radius 8, 13 / 500. A warning carries an icon in `text-warning`, not a coloured ground.
- **`Select`, `SortMenu`, menus:** check mark in ink. The sort's label stays visible on phones.
- **Selected text:** `bg-foreground/15`. **Scrollbars:** `scrollbar-color: hsl(var(--field)) transparent`, the 6 px rules go.

---

## 7. Layers, numbers, rows

### 7.1 Dialogs and sheets

| | Form or picker | Decision (`ConfirmDialog`) |
|---|---|---|
| Phone | sheet from the bottom, full width, `rounded-t-3xl`, at most 92 dvh, buttons fixed at its foot | centred, 358 px |
| From 768 | centred, 448 px | centred, 420 px |

- `kind="form" | "confirm"`, `size="md" | "lg"` (448 or 736 px; `lg` is for Paylaş with its picture). Radius 28, padding 24 (phone 20), title 21 / 600, close button 40 px (44 on phones), `shadow-modal`. The component owns these; pages pass no classes for them.
- Scrim: `--scrim` (12), clean, no blur.
- Buttons right, 12 px apart, side by side at every width, main one last. If they do not fit, the main one goes on top.
- Sheet: 320 ms `cubic-bezier(.32,.72,0,1)`, out 220 ms. Dialog: opacity and .96 → 1, 200 ms, out 140 ms.
- The 36 × 4 handle works: dragging from the top 44 px follows the finger; past a quarter of the height or faster than 500 px/s it closes, else it returns in 220 ms.
- **Typed input is never lost to a stray tap.** While a form is dirty, a tap outside and the drag do not close it. X and "Vazgeç" do.
- Focus: first field on desktop, the title on a phone (the keyboard should not jump up before you have read what it is about).

### 7.2 Ask only about what cannot come back

**`ConfirmDialog`** only for: a position, all notifications, the account. It shows the thing itself: a row with its `LandMark`, name and what is in it ("60 adet, ₺23.004"), then one line, "Bu işlem geri alınamaz." Title is the act: "Pozisyonu Sil", the same words on the red button. Focus on "Vazgeç".

**Everything else happens at once and can be taken back**: watchlist entry, alarm, scenario, one notification. Row leaves in 160 ms, toast "ASELS listeden çıkarıldı." with **Geri Al**.

`hooks/useUndoableDelete.ts`: **wait before deleting, do not add again.** Adding again would lose the date it was added (İzleme Listem now measures from it), its order, an alarm's history. So: hide the row, keep the server untouched, send the `DELETE` when the toast ends (`onAutoClose`, `onDismiss`) or when the page goes to the background (`visibilitychange`). "Geri Al" only shows the row again. The hidden ids live in a small store that every list and count reads, so a share removed on İzleme Listem is gone from Panel and from the search too. If the request fails, the row returns with "Çıkarılamadı. Tekrar deneyin." If the browser dies in those seconds, nothing was deleted, which is the safe side.

### 7.3 Menus and hints

- Menus: from the corner of their trigger, .96 → 1 and opacity, 200 ms, out 140 ms, `shadow-float`, radius 16, rows 40 px (44 on phones).
- **`InfoTip`** replaces explanatory tooltips: 18 px "i" in a 44 px target, a popover that opens on tap, click and Enter. At most two sentences.
- `Tooltip` only names icon buttons, only with a mouse, after 400 ms.

### 7.4 Toasts

`lib/notify.ts` is the only door: `notify.done(text, { undo })`, `notify.failed(text, { retry })`, `notify.info(text, { action })`.

- 56 px, 380 px wide, radius 16, `bg-popover border border-border shadow-float`, text 15 / 500, icon 20, action 15 / 600 as ink text in a 40 px target, X inline.
- Bottom right, 24 px from the edges. Phone: full width minus 32 px, 16 px above the tab bar.
- `unstyled: true` and `className="font-sans"`: sonner sets its own typeface with zero specificity, so a class is enough.
- Icon neutral for done, `text-danger` for failed. No coloured borders.
- Lasts `clamp(4 s, 1.8 s + 55 ms per letter, 10 s)`, with an action at least 6 s. **Errors stay** until closed. At most 3.
- Success is only said when you cannot see it: no "Ayarlarınız kaydedildi" when the word on the page has changed.
- Failed ones carry `role="alert"` inside; the rest are polite.

### 7.5 One grammar for rows and numbers

**Change is a signed number:** +%0,37 · −%2,89 · %0,00, 15 / 500, green, red, muted. No arrow, no pill. `ChangeBadge` goes; `Percent` stays.

**`LandMark`**, `ui/land-mark.tsx`: the last month as a small piece of land that stands on the row's hairline. 56 × 30 (34 high in 64 px rows). Line 1.5 px `--muted-foreground`, under it flat `--muted` (`--input` on an active row). SVG, no canvas. Neutral on purpose: the land says how it went, the number beside it says how much.

- One scale per list: `monthScale(rows)` in `lib/month-scale.ts`, each month relative to its first close, span at least 8 %, so a quiet month looks quiet.
- No data: the space stays empty, names keep their edge.
- Replaces `SymbolMark` (two letters that repeat the ticker) and `Sparkline` in rows. **Phones see the month for the first time.**

**`SymbolRow`:** `LandMark` · symbol 16 / 600 · detail 13 muted · figures right. 56 px, phone 64. `lead?: 'month' | 'none' | ReactNode`, default `month`; `spark` becomes `month`, plus `scale`. Hover `bg-accent/60`, nothing grows.

**`SymbolListHead`** also on phones: "Son 1 Ay" over the marks (49 px, fits their 56), the figure's own period at the right ("Bugün", "Toplam"). When the figure is the month itself, only the right label. A line without a label beside a number with another period is how M14 happened.

On Panel: "Bugün Ne Değişti" has its own measure, the bar, so `lead="none"`. For "İzlediklerim" I recommend `month`; it costs one cached request. Its owner decides. The two-letter tile goes either way.

Also gone in rows: exchange chips, `Sparkline`; `DuelLine` with the landing's bento.

---

## 8. Waiting, nothing, failure

### 8.1 One loading face

1. The frame stands from the first paint: logo, name, menu. `RouteFallback` becomes an empty page inside it. `AuthGate` is not needed at all: the stored session is read before the first render, so signed in shows the frame and signed out goes to sign-in at once (start `authStore` with `isLoading: false`, drop the flag). The layout itself is a lazy chunk (`App.tsx:38,150`): when a session is stored, request it and the page's chunk before React renders, and let the `Suspense` fallback be the plain `Bar` with logo and name, which ships with the entry file. `BrandLoader`, `PageLoadingState` and all "yükleniyor…" lines go.
2. After 300 ms the top line: 2 px, `bg-foreground`, from the left. One for the whole app (`TopLoader`).
3. After 300 ms, first load only: the skeleton.
4. After 8 s, under the title: "Beklenenden uzun sürüyor." with "Tekrar Dene".

Fast answers therefore show nothing between two pages. Data already on screen stays while it refreshes.

### 8.2 Skeletons

- Exactly the coming geometry: real row heights, hairlines, the mark's 56 × 30 block. No boxes that are not there later.
- `bg-muted` blocks, and one light band over the whole group instead of one per bar: `::after` on the group, a gradient in the *ground's own colour*, so it shows on the blocks and vanishes between them. 1.6 s, ends when the content arrives. (`background-attachment: fixed` would do the same in fewer lines, but not on iOS.) Reduced motion: still.
- A scene waits as sky with a flat horizon, and its land rises out of it.
- `isPending`, not `isLoading`.

### 8.3 `EmptyState`

Left aligned. Title 21 / 600, one sentence, then **the next step itself, not a picture**: up to three real suggestions as rows with their month and "Ekle", or one button. No icon tile, no illustration.

"**İzleme Listeniz Boş** · Bir hisse ekleyin, buradan takip edin." and THYAO, ASELS, BIMAS with "Ekle".

### 8.4 `ErrorState`

Left aligned, neutral, no red tile. Title 21 / 600, one sentence, outline button "Tekrar Dene" with icon and its own spinner. Keeps the height of what is missing, so the page does not jump. `variant`: `panel`, `inline` (one line inside a list), `scene` (on a `bg-background` chip). `role="alert"`.

`ErrorBoundary` uses the same part and the app's `Button`: "Bu Sayfa Açılamadı", "Tekrar Dene", "Panele Dön".

### 8.5 Offline and stale

- Offline: a 36 px strip under the bar, `bg-muted`, 15 px: "Çevrimdışısınız. Son fiyatlar 14.32." Hidden 2 s after the connection returns, and everything refetches.
- No suffix on the time: "14.32’de" and "14.40’ta" need different ones.
- One price missing: `UnavailableValue` in its place, as today.

---

## 9. Motion

### 9.1 Everything that moves in the shell

| What | In | Out | Curve |
|---|---|---|---|
| Hover | 160 ms | 160 | `--ease-brand` |
| Press | 100 | 220 | same |
| Menu, search sheet | 200, opacity in the first 120 | 140 | in brand, out ease-in |
| Dialog | 200 | 140 | same |
| Phone sheet | 320 | 220 | `cubic-bezier(.32,.72,0,1)` |
| Navigation line, name opens | 240 | 240 | `cubic-bezier(.65,0,.35,1)` |
| Segmented pill | 200 | | same |
| Search land | 280 | | `--ease-brand` |
| Row leaves | 160, then the gap closes in 200 | | |
| Theme circle | 420 (700 today) | | `--ease-curtain` |
| Page change | opacity 150 | none | |

Reduced motion: opacity only, 150 / 100 ms; nothing travels.

### 9.2 What goes

`PageTransition` and its blur, `.page-stagger`, `.stagger-children`, `SplitText` in `PageHeader`, menu entrance, all hover scaling (`symbol-row.tsx:78`, `DashboardLayout.tsx:211,215`, `PairScene.tsx:58`, `WishList.tsx:313`, `MarketPage.tsx:341`, `LandingPage.tsx:125`), the pointer glow (`data-spotlight`, `GlobalPointerFx`), `Magnetic`, `RollText`, `ScrollProgress`, `FadeIn`, `BrandLoader`.

The page's own land is the entrance. Everything around it stands still.

### 9.3 Changing pages: focus, scroll, Back

- **Focus** goes to the new page's `h1`, `preventScroll`, except on first load. `Page` does it on every change of `pathname`, also from one share to another.
- **Scroll:** `history.scrollRestoration = 'manual'`; remember `scrollY` per `location.key`. Forward: top. Back and forward buttons: the old place, before paint; if the page is still too short, keep trying on resize for up to 800 ms.
- **Back has no fade.** You were there a second ago.
- Skip link "İçeriğe Geç", 44 px, top left, goes to the `h1`.

---

## 10. The intro

**Recommendation: remove it.** The hero's sun already walks from the purchase to today and lays the real land under it (`RidgeScene`, rise 1500 ms, walk 1700 ms). That is the intro, with real prices, and the sentence is usable meanwhile. The curtain shows invented ones first and hides the real one for about 2.5 s.

`landing.md` comes to the same result. Because `CLAUDE.md` describes the intro as a feature, **the owner decides.** If it stays: at most 1 s, real prices from `useShowcase`, "siz", in land instead of lines.

When it goes: `fx/Preloader.tsx`, `introDone`, `playIntro`, `finishIntro`, `INTRO_KEY` in `motionStore`, the waits in `fx/SmoothScroll.ts:23,45,47` and `WishHero`. The account spec's line about setting `ka-intro-seen` then falls away.

---

## 11. Icons

- One weight for all, one rule: `.lucide { stroke-width: 1.75 } .lucide > * { vector-effect: non-scaling-stroke }`. Today a 16 px icon is thinner than a 24 px one.
- **`PathsIcon`** for Karşılaştır, instead of `GitCompare`, a programmer's symbol: a price line that splits into two outcomes. 24 × 24, round caps and joins:
  `M3 17 7.5 12.5 11 14.5 20.5 5` and `M11 14.5 15.5 18.5 20.5 17`.
  Tried at 16, 22, 24 and 48 px. A plain fork with dots was rejected: it reads as "share".
- The bell means alarms, nothing else. Sizes: 16 in buttons, 18 in menus, 20 in the bar and toasts, 22 sidebar, 24 rail and tabs.

---

## 12. Tokens

New or changed here; the colours go into `colors`, the shadows into `boxShadow` of `tailwind.config.js`. All land, line, sky and sun colours belong to the scene owner; this spec only names them.

| Token | Light | Dark | Measured |
|---|---|---|---|
| `--field` | `220 6% 56%` | `220 5% 44%` | on background 3.2 / 3.7, card 3.3 / 3.5, popover 3.3 / 3.3 |
| `--thumb` | `0 0% 100%` plus border | `220 5% 25%` | text on it 17 / 9 |
| `--scrim` | `220 14% 10% / .42` | `0 0% 0% / .62` | |
| `--shadow-float` | `0 10px 28px -8px hsl(220 14% 10% / .18)` | same with black .5 | one shadow, not a stack |
| `--shadow-modal` | `0 24px 56px -16px hsl(220 14% 10% / .28)` | same with black .6 | |

Cards have a border and no shadow.

Radius in `tailwind.config.js`: `sm` 8 · `md` 10 · `lg` 12 · `xl` 16 · `2xl` 20 · `3xl` 28 px. Controls 12, menus and toasts 16, cards 20, dialogs and sheets 28. `--radius` goes. This changes about 90 existing classes by 2 to 4 px: look at each page once.

Checked with today's tokens: muted text on background 5.7 / 7.3 and on `--muted` 5.3 / 5.9; white on `--action` 6.3 / 5.0, on `--destructive` 5.8 / 4.7; `--line-b` as the 2 px underline 3.0 on background and 3.1 on popover in light. That is the limit: do not make the light `--line-b` any lighter.

Delete from `index.css`: `.glass-card`, `.glass-panel`, `.hairline`, `.number-positive`, `.number-negative`, `.skeleton`, `.hero-fit`, `.marquee`, `.scroll-cue`, `.brand-loader-line`, the `--glass-*` and `--hairline` tokens, once a search shows no user.

---

## 13. Copy

Titles, buttons and menu items in Title Case; sentences in sentence case; "siz" everywhere; no "Başarılı!".

| Where | Today | New |
|---|---|---|
| `NotificationsPage.tsx:167` | Okunmamış bildirim yok / Henüz bildirim yok | Yeni Bildirim Yok / Henüz Bildirim Yok |
| `:231` | Tüm bildirimler silinsin mi? | Tüm Bildirimleri Sil |
| `:261` | Bekleyen alarm yok | Bekleyen Alarm Yok |
| `WatchlistPage.tsx:190` | İzleme listesi yüklenemedi | İzleme Listesi Alınamadı |
| `:199` | İzleme listeniz boş | İzleme Listeniz Boş |
| `:284` | Listeden çıkarılsın mı? | no question, "Geri Al" |
| `PortfolioPage.tsx:254,263` | Portföy yüklenemedi, Portföyünüz boş | Portföy Alınamadı, Portföyünüz Boş |
| `:334,390` | Açık pozisyonunuz yok, Kapanan pozisyon yok | Açık Pozisyonunuz Yok, Kapanan Pozisyon Yok |
| `:444` | Pozisyon silinsin mi? | Pozisyonu Sil |
| `MarketPage.tsx:158`, `DashboardPage.tsx:233` | Piyasa verisi alınamadı | Piyasa Verisi Alınamadı |
| `DashboardPage.tsx:105,142,187` | Portföy verisi alınamadı, Henüz pozisyon yok, Listeniz boş | same words in Title Case |
| `SettingsPage.tsx:174` | Ayarlar yüklenemedi | Ayarlar Alınamadı |
| `StockDetailPage.tsx:203,301` | … bulunamadı, Grafik verisi yüklenemedi | … Bulunamadı, Grafik Verisi Alınamadı |
| `AlertsPage.tsx:166,247` | Henüz alarm kurmadınız, Bu filtrede alarm yok, Alarm silinsin mi? | Henüz Alarmınız Yok, Bu Filtrede Alarm Yok, "Geri Al" |
| `compare/WishList.tsx` | Bu Keşke Silinsin mi?, toast "Keşke silindi" | no question, toast "Keşke silindi." with "Geri Al" |
| `WishHero.tsx`, `PortfolioHero.tsx:131` | Sonuç hesaplanamadı, Geçmiş değer alınamadı | Sonuç Hesaplanamadı, Geçmiş Değer Alınamadı |
| `ui/error-state.tsx:23` | Veriler yüklenemedi | Veriler Alınamadı |
| `ErrorBoundary.tsx:45` | Bir şeyler ters gitti | Bu Sayfa Açılamadı |
| skip links | İçeriğe atla | İçeriğe Geç |
| theme | Sistem | Cihaz |

One verb for a failed fetch: *alınamadı*. Toasts use `displaySymbol` ("THYAO", never "THYAO.IS") and end with a full stop.

---

## 14. Building it

### New

`layout/{Bar,TopBar,SideNav,TabBar,AccountMenu,Page,SessionMark}.tsx` · `search/WishSearch.tsx` · `ui/{land-mark,number-field,info-tip,masked,paths-icon,sheet}.tsx` · `hooks/{useSymbolCombobox,useAlarmWatch,useUndoableDelete,usePrivacy,useScrollMemory,useDelayedFlag}.ts` · `lib/{search-groups,recent-symbols,month-scale,notify}.ts` · `monthAnswer` in `lib/wish.ts`, `parseAmount` and `formatForInput` in `lib/format.ts`

### Changed

`layout/DashboardLayout.tsx` (530 lines → about 60: frame, `useAlarmWatch`, visit mark) · `App.tsx` · `SymbolSearch.tsx`, `wish/SentenceSlot.tsx` · `ui/{button,input,segmented,toggle,badge,avatar,select,sort-menu,popover,dropdown-menu,tooltip,dialog,confirm-dialog,toaster,empty-state,error-state,skeleton,value,symbol-row,page-header,panel,card}.tsx` · `fx/{TopLoader,RouteFade}.tsx` · `ErrorBoundary.tsx`, `BrandLogo.tsx` · `stores/{themeStore,motionStore}.ts` · `index.css`, `tailwind.config.js`, `index.html`, `public/site.webmanifest` · every page's root element → `<Page>`

### Deleted

`fx/{BrandLoader,Preloader,GlobalPointerFx,Magnetic,RollText,SplitText}.tsx` · `Motion.tsx` except what still has a user · `ui/{symbol-mark,sparkline}.tsx` · `InfoTooltip`, `Skeleton`, `ShimmerStats`, `GlassCard`, `ChangeBadge` · `updatedLabel` · dead CSS (12)

`SplitText`, `Magnetic` and `SymbolMark` still have users on other pages today. Delete each file when its last user is gone, not before.

### Order

1. **Bugs that need no design, can ship alone:** H1 (`useAlarmWatch`), H4 (`Masked`), H5 (`parseAmount`), H6, H8, M10 (`isPending`), M12, M13.
2. Tokens, radius, `hoverOnlyWhenSupported`, icon weight, then controls (6). Every page gets better without being touched.
3. Frame and `Page` (3), account menu (5.2). Do this **before** the pages: their widths depend on it.
4. Rows, states, layers, toasts (7, 8).
5. Keşke Araması (2).
6. Motion clean-up, scroll memory, intro (9, 10).
7. Session mark (5.4), then the lines below in `CLAUDE.md`.

### Tests (Vitest)

| File | Cases that matter |
|---|---|
| `format` | every row of 6.3, both directions |
| `wish` | `monthAnswer`: each row of 2.4; gain, loss, flat; hidden never contains a digit; no `₺-` |
| `search-groups` | "ısp", "İŞ", "sise" → Şişecam; no share twice; server results never reorder; `completionOf`: "türk ", "as ", "I" |
| `month-scale` | 8 % minimum, one row, missing months |
| `recent-symbols` | order, limit 6, storage that throws |
| `session` | 09.59, 10.00, 18.10, 18.11, Saturday, 29 Ekim, a reader in another time zone |

### Lines to change in `CLAUDE.md`

Sidebar "takes 256px from `md`" → rail 88 from `md`, sidebar 224 from `xl`, padding from `Page` · "marks, sparklines" → `LandMark` · destructive actions: `ConfirmDialog` only for what cannot come back, otherwise "Geri Al" · `PageTransition` and `page-stagger`, `data-spotlight`, `fx/` list, intro · amounts through `NumberField`, hidden ones through `Masked` · search is the name.

---

## 15. Done when

- [ ] 390: logo, name with magnifier, initials. Nothing else in the bar. Search opens with the keyboard on the first tap, no zoom, Back closes it.
- [ ] 768: content is 632 px wide. 1440: search field and page content share their left edge.
- [ ] The page's name stands on the screen once, plus once in the navigation.
- [ ] Typing "türk" fills "Hava Yolları" in grey; ↓ changes word, sentence and land together; the list does not move.
- [ ] Choosing a share leaves the field empty. Clicking elsewhere never navigates.
- [ ] A price reaches its alarm while the user stays on Panel: toast and dot within 2 minutes.
- [ ] Typing five letters quickly sends at most two requests for months.
- [ ] With hidden amounts, searching the DOM of Panel, Portföyüm, a share and the search finds no lira amount, no quantity, no buying price.
- [ ] "1.250" adet is saved as 1250. Editing a position of 1250,5 and saving without a change keeps it.
- [ ] Dark in the menu, open Ayarlar: still dark. Reload: still dark.
- [ ] Remove a watchlist entry, "Geri Al": same place, same date. Remove, wait, reload: gone.
- [ ] Tab change: page there within a frame when cached, nothing blinks, `h1` has the focus. Back: old scroll position, no fade.
- [ ] Nothing in the shell is blurred. No blue except main button, focus, switches that are on, and the logo.
- [ ] Every target on a phone is at least 44 px. The switch's thumb has 2 px on both sides.
- [ ] Forced slow network: nothing before 300 ms, then a skeleton that matches, after 8 s the sentence. Aeroplane mode: strip, no empty states.
- [ ] 320 px, 200 % zoom, reduced motion, keyboard only, both themes.
- [ ] `npm run lint && npm run test && npm run build`

**Not checked by me, needs a real device:** first-tap keyboard and safe areas on an iPhone, the tab bar with Android's keyboard, VoiceOver and TalkBack with the combobox inside a label, how the name's opening feels.

---

## 16. With the other specs

### Who decides what

| Part | Decided in | Others |
|---|---|---|
| `Page`, `--gutter`, `--bar-h`, `--tab-h`, widths | here, 3 | dashboard 4.1 and 4.3 use the values in 3.5 |
| Bar on landing and shared; phone menu | landing 5, on `Bar` | height 56 on phones, not 64 |
| Theme rule, `useSaveTheme`, `useSignOut`, visit mark | account 3.2, 3.8 | menu calls them |
| Theme word | here: **Cihaz** | landing's text says "Sistem", its sketch "Cihaz" |
| Hidden amounts | here, 5.3: `₺••••••`, never blur | same as dashboard 7; account 9.3 shows the mask instead of a blur in its picker; portfolio sketch still shows "200 adet" |
| Button sizes | here, 6.1 | account's `size="xl"` = `lg` |
| Dialog radius, padding, button row | here, 7.1 | account 10 drops its own classes; change password is a form, delete account a decision |
| `Segmented look="bare"` | here, from dashboard 4.5 | |
| Wish sentences | `lib/wish.ts`, already on disk | search adds `monthAnswer`; dashboard's `lib/verdict.ts` and landing's `lib/wishes.ts` should add to it, not stand beside it |
| `ui/disclosure.tsx` | compare, on disk | the one part for "Bütün Sayılar"-style lines |
| `.bleed-phone` | compare, on disk | becomes `data-bleed="phone"`, 3.5 |
| `lib/session.ts` | dashboard, plus `sessionShare` | |
| `LandStrip` props | scene owner | `delay` (landing), `surface`, `tone`, `morph` (here) |
| `Choices` in `components/wish/` | landing, account | |
| Alarms and notifications as one pair | alarms spec, entry point here, 5.1 | |

### Seen while reading, not mine to fix

- **"Fark etmezmiş" has three limits:** 1 % in the code that exists (`lib/wish.ts`), 3 % in `landing.md`, 0,5 % in `dashboard.md` and `account.md`, in three functions all called `verdictOf` or doing its work. The same pair can then be "Keşke" on one page and "Fark etmezmiş" on the next. One function, one limit: `lib/wish.ts`.
- **Three label stackers** planned (`stackDown`, `stackRungs`, today's `stackLabels`). One with options.
- Sign-in's button spans the 24 rem column on desktop. By the owner's own rule it should have its natural width there.

### Open for the owner

1. **Intro:** remove (recommended here and in `landing.md`) or keep?
2. **Two-letter tiles:** this replaces them with the month everywhere. If the app ever gets real company logos, they belong in exactly that place.

### Risks

- *The caret jumps left.* You click the field at x 256 and the caret appears at x 128, where the blank is. The 240 ms of "Alsaydım" moving aside is there to explain it. If it confuses in practice, open the blank at the field's place and let the name come to it.
- *A month here, dividends there.* The search uses raw closes, the share page adjusted ones. In a dividend month they differ by the dividend. Rare, small; `api/stocks` could adjust later.
- *An alarm check every 2 minutes per open tab* costs function calls on a small plan. It runs only with active alarms and visible tabs.
- *The delayed delete* must also run when the user signs out: send pending ones before `logout()`.
- *`:has()` for the tab bar* needs a browser from 2023 or newer. Older ones only lose the hiding.

### Considered and set aside

- **The sentence permanently in the bar.** Beautiful alone, but beside the pages' own sentences there would be two on every screen.
- **A command palette in the middle of the screen.** Everybody has one, and it hides the page you are asking about.
- **Typing two shares to compare them** ("thyao asels"). Good second step, after this one has proved itself.
- **A sixth tab for alarms.** Six labels at 13 px do not fit 360 px.

**Sources:** `/home/user/dev-starter/machine/brain/taste.md` and `machine/skills/interaction-craft/` (the owner's written rules and timings); two of his memory notes, on consistent interfaces and on readable Title Case (phone bar with logo and one button, 44 px targets, red sign-out, outlined second buttons, icons on decision buttons).
