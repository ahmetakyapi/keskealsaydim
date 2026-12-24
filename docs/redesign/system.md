# System: one ground for every page

Cross-cutting spec. Paths are under `./frontend/src` unless they start with `tailwind.config.js`.

**Based on:** every still in `base/` looked at, positions measured from the 1440 stills with PIL (`spec/tmp/sys-measure.py`, `sys-edges.py`), the source at about 19:40, and `LEAD.md`, `shell.md`, `dashboard.md`, `compare.md`, `account.md`, `landing.md`. Portföyüm, İzleme Listem, Alarmlar and Piyasa had no written spec yet, only sketches; those are what section 6 refers to. Nothing was run or built.

**Sketches of the result** (sizes and colours exact, month lines invented): `system-1-zemin-1440.webp`, `system-2-zemin-390.webp`, light and dark. They show the anatomy with ordinary rows, not a page design; each page's own spec puts its one thing on this ground.

**Order of authority:** `LEAD.md`, then this file for surfaces, spacing, type roles and the values in section 4, then `shell.md`, then the page specs. Controls, dialogs, frame, search and motion stay as `shell.md` decided; they are not repeated here.

---

## 1. Verdict on today's screens

| | Score | Why |
|---|---|---|
| Visual | 5.5 | Tidy grey boxes. The scene is worth more than everything around it. |
| Hierarchy | 5 | 32 px page title, then 16 px section titles that are smaller than the 18 px text inside their own cards. |
| Originality | 4 | Take the scene away and this is any card dashboard. |
| Usability | 6 | Works, but headings do not stand over their numbers and labels change meaning between lists. |
| Detail | 4 | The same thing is done two to four ways in thirteen places (section 2). |

**Eye lands today:** on the blue button or the box edges, because every block has the same frame. **Should land:** on the page's one figure, sentence or land; then on titles; then on rows.

## 2. The same thing done two ways

Measured at 1440, light, unless noted.

| # | Sev. | Thing | Found | Decided |
|---|---|---|---|---|
| 1 | high | **Left edge of text** | Page title x 288. Text inside blocks starts at 293 (dashboard strip), 310 (alarms, market cells), 313–314 (panels), 316 (share), 318 (heroes), 322 (compare), 324 (notifications). Eight edges. | One: the gutter |
| 2 | high | **Surface** | A card is 1.04 : 1 against the page in light and 1.07 : 1 in dark, so the box is only an outline plus a 5 % shadow. The outline is drawn around everything: 13 files render `Card` or `Panel` | No card for page content (3) |
| 3 | high | **Boxes in boxes** | Alarmlar: a card holding four bordered cards (`AlertsPage.tsx:200`). Hisse: a bordered link in a panel (`StockDetailPage.tsx:388`). Portfolio hero: grey switches in a white strip in a card | Rows on hairlines |
| 4 | high | **Section title** | 16 px (`panel.tsx`), 15 px muted ("Bugün" on Bildirimler), 32–56 px landing. Content beside it is 18 px | 21 / 600 |
| 5 | medium | **First block's y** | 154 Ayarlar, 156 Bildirimler, 180 Panel, Portföyüm, İzleme, Alarmlar, 186 Piyasa, 232 Hisse, 271 Karşılaştır | 168 on every page with a title, 64 where a scene is first |
| 6 | medium | **Row pitch** | 68 dashboard, 73 portfolio and watchlist, 65 market, 47 compare table, 69 saved wishes. New specs add 70 (dashboard) and 56/64 (shell) | 56, phone 64 |
| 7 | medium | **Head over figures** | With row actions the head is `pr-12` (48 px) while the button takes 44 (`w-10` + `gap-1`): "Fiyat ve Bugün" ends at 1335, its figures at 1339; "Pay" and "Son 1 Ay" are off by the same 4 px (`symbol-row.tsx:46`) | One grid for head and rows (5.3) |
| 8 | medium | **Change** | "↗ %1,01", "+%1,08", "+₺2.496,11 +%1,08", unsigned in `ChangeBadge` | Signed number, no arrow (shell 7.5) |
| 9 | medium | **One-of-many** | `Segmented` 42 px (46 on phone) with filled track; view toggle beside it outlined without fill (`WatchlistPage.tsx`, seen at x 1338–1407, y 181–219); blue tiles (`SettingsPage.tsx:277`, `AlertsPage.tsx:508`) | shell 6.4 |
| 10 | medium | **Blue outside its job** | Allocation bar, range bar, portfolio share bars, unread dot and tint, avatar, switch, check marks, target line, links: 15 `bg-primary`, 13 `text-primary`, 5 `border-primary` | Section 4.4 |
| 11 | medium | **Empty room** | Alarmlar ends at y 728, İzleme 649, Bildirimler 603 of 900; list rows leave about 500 px between name (x 365) and line (x 863) | Two columns from `xl` or the page's own measure in the middle |
| 12 | low | **Gaps between blocks** | 16, 20, 24, 26 and 32 | 40, `xl` 56 |
| 13 | low | **Radius** | Was running backwards (`lg` 16, `xl` 12). `tailwind.config.js` has the new ladder since 19:40; the components still carry the old class names and 6 × `rounded-[2rem]`, 1 × `rounded-[10px]` | 4.3 |

Also measured: the dark and light stills have the same geometry to the pixel, so layout parity is fine. `settings-1440-dark.webp` is painted light (page colour 251 251 252): the theme bug described in `account.md` H1.

**Keep:** one typeface with ₺, the 13 / 15 px floor, tabular columns, the neutral greys, the quiet nav, Title Case, the scene.

---

## 3. The one change: Tek Zemin

**The land in this product stands on a ground. From now on everything stands on that same ground.**

No page content sits in a card any more. A page is one surface. A section is a title, one firm line under it, and rows on hairlines. Whatever measures something stands *on* its line: the month's little land in a row, the day's bar on Panel, the wish bars on Portföyüm, the alarm's lane. The line is a horizon, not a divider: it is the zero, or the floor, of what stands on it.

What the eye gets: one left edge instead of eight; 48 px more width in every list; titles that can be 21 px because no frame competes; in dark mode no 1.07 : 1 boxes that look like a fault. And the one scene per page finally is the only framed or painted thing on it.

**Why ours.** Any product can delete its cards. Here the line that replaces them is the scene's own horizon, and real price data stands on it in every row.

### 3.1 The four surfaces, and nothing else

| Surface | Looks like | Used for |
|---|---|---|
| **Ground** | `bg-background`, no border | All page content, bars, navigation |
| **Picture** | sky, land | One scene per page. Dashboard bleeds; compare and shared as built: bleed on phones, `rounded-3xl border` from 768 |
| **Quiet fill** | `bg-muted`, no border, `rounded-lg` or less | Segmented track, badge, skeleton, `LandMark`'s land, hover and active row |
| **Floating** | `bg-popover border border-border shadow-float` or `shadow-modal` | Menu, dialog, sheet, toast, search. Only what lies over the page may look like it does |

One exception: the landing receipt is paper and stays paper.

**Rule for reviewers:** if a border closes into a rectangle and the thing neither floats, is a picture, nor can be pressed or typed in, it is wrong.

### 3.2 Anatomy

| | Phone | 768 | ≥1280 |
|---|---|---|---|
| Left and right edge | 16 | 24 | 32, content at most 1280 |
| Bar to title | 24 | 24 | 32 |
| Title block | min 44 high | 40 | 40 |
| Title to first section | 24 | 24 | 32 |
| Section title | 21 / 28, 600 | same | same |
| Title to firm line | 12 | 12 | 12 |
| Row | 64 | 56 | 56 |
| Section to section | 40 | 40 | 56 |
| Two columns, gap | – | – | 64 |

At 1440: title top 96, first section at 168, its line at 208. That holds for every page that has a title, whatever stands beside it.

### 3.3 States

| State | On the ground |
|---|---|
| Loading | Real title, firm line, rows of `bg-muted` blocks on true hairlines. No outline that disappears later |
| Empty | Title and firm line stay; one sentence, then the next step (shell 8.3), left-aligned |
| Error | Title and firm line stay; `ErrorState` under it, keeps five rows' height |
| One row | Row and its hairline. Do not stretch it |
| Forty rows | Hairlines only; head sticks under the bar: `sticky top-[var(--chrome-h)] z-10 bg-background` |
| Long name | Name truncates, figures never |
| Hidden amounts | `Masked`; column width does not change because it is always six dots |

---

## 4. Tokens, before → after, in this order

### 4.1 `index.css`

Read by selector; the file is being edited. Values marked ✓ are already there.

| Token | Light before → after | Dark before → after | Measured after |
|---|---|---|---|
| `--border` | `220 9% 91%` → **`220 9% 88%`** | `220 5% 17%` → **`220 5% 20%`** | 1.19 → 1.28 / 1.32 → 1.47 on the ground. It now carries the page alone |
| `--muted`, `--accent` | `95%`, `94.5%` → **`220 9% 93%`** both | `15%` → **`220 5% 17%`** both | fill on ground 1.14 / 1.32; muted text on it 5.05 / 5.55; green 4.8 / 7.0, red 4.9 / 5.1 |
| `--thumb` | `0 0% 100%` ✓ | `220 5% 25%` → **`220 5% 28%`** | needed because its track got lighter |
| `--field` | `220 6% 56%` ✓ | `220 5% 44%` ✓ | 3.2 / 3.7. **Also the firm line under a section title** |
| `--input` | unchanged | unchanged | outline buttons |

Then, when a search shows no user: delete `--surface`, `--surface-raised`, `--surface-overlay` (use `background`, `muted`, `popover`; the receipt takes `popover`), `--card` pair, `--secondary` pair, `--path-b`, `--gap-a`, `--gap-b`, `--hairline`, `--glass-*`, `.glass-card`, `.glass-panel`, `.hairline`, `[data-spotlight]`. `Weave.tsx`, `LandStrip.tsx`, `AllDays.tsx` and `share-picture.ts` read `--card` today: they get `--background` (`LandStrip` has the `surface` prop for it; it keeps `--popover` for search).

Rhythm of `.page` (class exists):

```css
.page { row-gap: 2.5rem; }                       /* was 1.5rem */
.page > header + * { margin-top: -1rem; }        /* title to first section: 24 */
@media (min-width: 1280px) {
  .page { row-gap: 3.5rem; }                     /* was 2rem */
  .page > header + * { margin-top: -1.5rem; }    /* 32 */
}
```

Controls that belong to a section (filter, sort) go into its head, never into the page as a block of their own.

### 4.2 Numbers

`[data-numeric]` makes every figure tabular, also at 40 px, where "1" then stands in a hole. Rule: **columns are tabular, headlines are not.** From `text-xl` up add `proportional-nums` (it is a utility and wins over the base rule). `SceneFigure` keeps its own handling while it counts.

### 4.3 Radius, `tailwind.config.js` ✓, now rename in the components

| Where | Before | After | px |
|---|---|---|---|
| `segmented.tsx:38,61` | track `rounded-xl p-1`, pill `rounded-lg` | `rounded-lg p-[3px]`, `rounded-[9px]` | 12 outside, 9 inside |
| `popover.tsx:18` | `rounded-2xl shadow-2xl` | `rounded-xl shadow-float` | 16 |
| `dropdown-menu.tsx:19`, `select.tsx:41` | `rounded-xl p-1 shadow-xl`, items `rounded-lg` | `rounded-xl p-1 shadow-float`, items `rounded-lg` | 16 − 4 = 12, correct now |
| `SymbolSearch.tsx:245`, `toaster.tsx:18` | `shadow-xl` | `shadow-float` | 16 |
| `tooltip.tsx:18` | `rounded-lg shadow-lg` | `rounded-sm shadow-float` | 8 |
| `dialog.tsx:18,42` | `backdrop-blur-sm`, `rounded-2xl shadow-2xl` | `bg-scrim`, `rounded-3xl shadow-modal` | 28 |
| `symbol-row.tsx:71` | `rounded-xl` | hover shape, 5.3 | 8 |
| landing, auth, `PairScene` | `rounded-[2rem]` | `rounded-3xl` or gone with the part | 28 |

Inner radius = outer radius − padding. No bracket radius except the segmented pill.

### 4.4 Colour jobs, what each blue becomes

| Where | Before | After |
|---|---|---|
| `button.tsx:22` link, `LoginPage.tsx:158`, `RegisterPage.tsx:249`, `AllDays.tsx:163` | `text-primary` | `text-foreground underline underline-offset-4 decoration-input` |
| `dropdown-menu.tsx:62`, `select.tsx:85` check | `text-primary` | `text-foreground` |
| `toggle.tsx:43` | `bg-primary` | `bg-action` |
| `avatar.tsx:42` | `bg-primary/15 text-primary` | `bg-muted text-foreground` |
| `range-bar.tsx:29,33` | `bg-primary/35`, dot `border-card bg-primary` | `bg-muted-foreground/40`, dot `border-background bg-foreground` |
| `target-chart.tsx` target line and dot ring | `stroke-primary`, `border-card` | `stroke-line-b` (the price you wish for is a wish, `LEAD.md`), `border-background` |
| `AllocationBar.tsx:21,31`, `PortfolioPage.tsx:522` | `bg-primary` | `bg-line-a` (it is yours) |
| `NotificationsPage.tsx:322,343` | blue dot, blue tint | `bg-foreground` dot, no tint, title 600 |
| `TopLoader.tsx:49` | `bg-primary` | `bg-foreground` |
| `badge.tsx:10-14`, `NotificationsPage.tsx:40-44` | `/12` grounds that do not exist in the built CSS | `bg-muted text-foreground` |
| `StockDetailPage.tsx:388`, `AlertsPage.tsx:200,215,290,508` | blue borders and hovers | rows and `Segmented` |

After this `primary` has no user. Delete it with `--primary`; focus reads `--ring`. In light mode gold land on plain ground is 1.4 : 1 (landing 17), so on the ground gold always has its `--line-b` edge.

---

## 5. Shared components

### 5.1 `Section` replaces `Panel` and `Card` (`ui/section.tsx`)

```tsx
interface SectionProps {
  title: string;
  /** Where the whole list lives. */
  link?: { to: string; label: string };
  /** Filter or sort of this section. */
  actions?: ReactNode;
  /** Column names. They stand on the firm line. */
  head?: ReactNode;
  children: ReactNode;
  className?: string;
}

<section aria-labelledby={id} className={cn('min-w-0', className)}>
  <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2 md:min-h-10">
    <h2 id={id} className="display-sm text-xl">{title}</h2>
    {actions ?? (link && <SectionLink {...link} />)}
  </div>
  {head}
  <div className={cn('border-t border-field', head ? 'mt-1.5' : 'mt-1')}>{children}</div>
</section>
```

- The title's 28 px line in a 40 px row plus 4 to 6 px gives the 12 px to the line.
- `SectionLink`: 13 / 500, `text-muted-foreground hover:text-foreground`, class `hit`, no arrow icon, no padding, so its right edge is the column's right edge.
- `actions` that do not fit wrap under the title, left. Never two rows of controls.
- `h2` always; `CardTitle` was an `h3`.
- Two sections side by side: `<div className="grid gap-y-10 xl:grid-cols-2 xl:gap-x-16">`. Both lines are level because both heads are 40 px. If one head has a second line, use the subgrid from `dashboard.md` 4.6.

### 5.2 `PageHeader`

Before: centred grid, `SplitText`, `description` 15 px and `meta` 13 px as two kinds of subtitle; the button sat at y 108, or 111, or 96 depending on them.
After:

```tsx
<header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 sm:gap-x-6">
  <h1 tabIndex={-1} className="display-sm flex min-h-11 items-center text-2xl sm:text-3xl md:min-h-10">{title}</h1>
  {actions && <div className="flex items-center gap-2">{actions}</div>}
  {description && <p className="col-span-2 mt-1 text-sm text-muted-foreground">{description}</p>}
</header>
```

`meta` goes. Actions always share the title's line. A page whose title is a sentence ("Keşke izlemeye aldığım gün alsaydım.") uses the same element with `.wish-sm`; its real name is then an `sr-only` `h1`.

### 5.3 `SymbolRow`, `SymbolListHead`

- Height `min-h-16 md:min-h-14`, no vertical padding of its own; hairline `border-b border-border` on the `li`, **full width, from edge to edge**, also under the actions. The last row keeps its line.
- Symbol 16 / 600, was 15. Detail 13. Figure 16 / 600, second figure 13 / 500.
- Lead: `LandMark` 56 × 30 (shell 7.5), its foot on the hairline, text at x + 68.
- Hover: `before:absolute before:-inset-x-3 before:inset-y-0 before:rounded-sm before:bg-accent before:opacity-0 hover:before:opacity-100`, on phones `-inset-x-2` and only while pressed. The content never moves; `-mx-2 px-2` and `group-hover:scale-105` go.
- **Head and rows share one column definition**, so they cannot drift:

```tsx
// each list declares it once and hands it to both
const COLS = 'md:grid-cols-[3.5rem_minmax(0,1fr)_7rem_9rem_2.75rem]';
```

  Row: `grid items-center gap-x-3 grid-cols-[3.5rem_minmax(0,1fr)_auto] ` + `COLS`. Head: the same class, 13 px muted, `h-8`, right-aligned over right-aligned figures. Actions are a grid cell of 44 px in both. `pr-12` goes.
- Rows of another nature (Portföyüm's wish bars, İzleme's rulers, alarms) may be taller. They keep the edges, the hairline and the three text sizes.
- **Wide lists.** At 1152 px a plain row has an empty middle. Either the page's own measure stands there, or the list becomes two columns from `xl` (Piyasa). Never an 80 px line in 500 px of air.

### 5.4 The rest

| Part | Before → after |
|---|---|
| `disclosure.tsx` | `h-14 px-4 sm:px-8` → `h-14 px-0`, `border-y border-border`; padding from the caller only inside the compare scene |
| `skeleton.tsx` | outlined cards (`:18`, `:33`) → rows on hairlines |
| `empty-state.tsx`, `error-state.tsx` | centred with icon box → left-aligned without (shell 8.3, 8.4) |
| `segmented.tsx` | total 42/46 → 40/44; text 13 → 15 (shell 6.4) |
| Icons | sizes 12, 14, 16, 20, 24 today. 12 and 14 px go (21 places): 16 in text and buttons, else shell 11 |
| Dots in a legend | 8 px, `rounded-full`, 8 px before a 13 px label, everywhere |
| Deleted | `card.tsx`, `panel.tsx`, `symbol-mark.tsx`, `sparkline.tsx`, `ChangeBadge` when their last user is gone |

### 5.5 Type roles

Seven, and no other sizes on app pages. Scene figures keep their own scale.

| Role | Class | px |
|---|---|---|
| Label, detail, column name | `text-xs` | 13 |
| Text, control, link | `text-sm` | 15 |
| Row symbol and figure | `text-base font-semibold` | 16 |
| Lead sentence under a title | `text-lg` | 18 |
| Section, dialog, state title | `display-sm text-xl` | 21 |
| Second figure in a tall row, result in search | `text-2xl font-semibold` | 26 |
| Page title | `display-sm text-2xl sm:text-3xl` | 26 / 32 |

Running text at most `max-w-[62ch]`.

### 5.6 Motion

The ground does not move. No entrance for sections, lines or rows. Only what stands on a line may rise from it, once, when first seen: `scaleY` or the strip's own lay-down, 600 ms `--ease-brand`, at most 40 ms apart, not again on return visits. Hover fill 160 ms. Reduced motion: final state.

---

## 6. What changes per page

| Page | Apply | Arbitration |
|---|---|---|
| Panel | As its spec: hero bleeds, two sections without cards | Row 56 / 64, not 70: the day's bar lies on the 56 px hairline. Section lines firm |
| Portföyüm (sketch) | **Drop the sheet** around the sentence and bars. Sentence at the gutter, "3 Keşke / 2 İyi Ki" stand on the firm line, the axis runs down from it | Gains 48 px for bars, 40 px on a phone. Title and value at the top; no second frame |
| İzleme Listem (sketch) | **Drop the sheet.** The time ruler *is* the firm line: draw it in `field` | Tabular "+%31,7" at 21 px → proportional. Arrows → signed |
| Alarmlar, Bildirimler (sketch) | Drop the sheet; first alarm large on the ground, others are rows. "Alarmı olmayan izledikleriniz": outline buttons, `rounded-lg`, not pills | The `Segmented` next to the title is right; put it in `actions`, left of the button |
| Piyasa (sketch) | Already on the ground. Keep | Quotes line: no boxes, firm line only under the list heads |
| Hisse | One scene or chart on the ground, facts as rows in two columns, "Portföyünüzde …" one row | |
| Karşılaştır | Scene as built. "Keşke Dağı" and Keşkelerim on the ground: **no card, no 32 px padding** (compare 3 says 20 / 32) | Between sections 40 / 56, not 24. Weave's `aside` colours are read on `--background` |
| Ayarlar | Sentences on the ground, account rows on hairlines: already so in its spec | Rows 56 / 64 |
| Giriş, Hesap, 404, landing | No change from their specs; `rounded-[2rem]` → `rounded-3xl`; firm line and hairline tokens apply to the ruled lists | |

`divide-border/70`, `border-border/70` and `border-border/60` → full strength everywhere (9 places); three strengths of the same line are one too many.

---

## 7. Order of work

1. **Values** (4.1 table, 4.2). Ten minutes, every page better at once. Look at dialogs and hover states in dark.
2. **Class renames** in `ui/*` (4.3) and the blue list (4.4). No layout moves.
3. **`Section`, `PageHeader`, `.page` rhythm.** Make `Panel` a thin alias of `Section` for the time in between (`description` → muted line, `bodyClassName` ignored), so all pages lose their cards in one commit and each builder can rename later. `Card` alias: a plain `div` with `className`, so nobody's file breaks.
4. **`SymbolRow` + head** on one grid, with `LandMark`.
5. Pages per section 6, by their owners. Search each for a `p-5`, `p-6`, `sm:p-7` that was the card's padding and remove it.
6. Delete aliases, `Card`, `Panel`, dead tokens. `CLAUDE.md`: replace "one card per question" with "one ground: no card for page content; a section is `Section`; only floating layers have a surface"; `Panel` → `Section`; "Blue is … *the share you bought*" → ink.

Risk in step 3: a page that puts a 24 px padding on its own children will be indented for a while. That is visible and harmless.

## 8. Done when

- [ ] 1440, all app pages: page title, section titles, first column share x 256 (nav 224 + 32); last figures share the right edge.
- [ ] First section starts at y 168 on Portföyüm, İzleme, Alarmlar, Ayarlar; its line at 208.
- [ ] Column names end on the same pixel as the figures under them, with and without row menus.
- [ ] `grep -rE "<Card|<Panel|shadow-(sm|md|lg|xl|2xl)|backdrop-blur|text-primary|bg-primary|border-primary|rounded-\[2rem\]|/12\b"` in `src` is empty.
- [ ] One hairline strength, one firm line per section, no closed rectangle except pictures, controls, layers and the receipt.
- [ ] Dark: rows are separable at arm's length on a phone at half brightness (the reason for 20 %).
- [ ] 320 px: head and rows without overflow; seven-digit sums do not push the name below 72 px.
- [ ] Lists with 0, 1, 5 and 40 rows; loading has the final geometry.

## 9. Risks

- **"Çok sade" again.** The owner rejected a plain round before. Tek Zemin without the pages' own measures would be exactly that. It is a stage: ship steps 1 to 4 together with at least one page's big thing (Portföyüm's bars or İzleme's ruler), and judge them side by side. If a page still looks empty, enlarge its one thing; do not bring the box back.
- **Two columns without cards** need the 64 px gap. Below that the eye reads across.
- **Hairlines on cheap phone screens.** If 88 % disappears on a real device, go to 86 %, not to a border around things.
- **Lead's choice:** compare's frame from 768 while Panel bleeds. I kept both because `/compare` is the agreed bar, but it is the last place where one thing is done two ways. Bleeding it too (`data-bleed="all"`, text at the gutter, land numbers of compare 3 unchanged) would finish the system.
- Not verified: nothing here was seen running. The contrast figures are calculated from the tokens, positions are measured from stills taken before today's radius change.
