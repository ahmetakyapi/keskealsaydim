# Keşke Alsaydım

Turkish stock comparison and portfolio tracking app: "what if I had bought X instead?"

## Açık iş: önce ROUTEMAP

Yarım kalan tasarım turu `docs/ROUTEMAP.md`de. Oturum başında oku ve sahibinin yeni işiyle birlikte
gündeme al: önce onun istediğini yap, sonra listeden sırayla devam et. Bitirdiğin satırı aynı
commit'te güncelle. (Sahibinin isteği, 24 Aralık 2026.)

## Commit yazarı

Commitler her zaman `Ahmet Akyapı <ahmetakyapii@gmail.com>` adına atılır;
yazarı yalnızca "Claude" olan commit atılmaz. Claude, mesajın sonundaki
`Co-Authored-By: Claude …` satırıyla ortak yazar olarak görünür. Oturum
başında, ilk committen önce:

```bash
git config user.name "Ahmet Akyapı"
git config user.email "ahmetakyapii@gmail.com"
```

Bu kural sahibinin tüm repolarında geçerli (9 Ekim 2026).

## Stack

- **Frontend** (`frontend/`): React 18 + Vite 5 + TypeScript, Tailwind 3, Radix UI,
  Framer Motion, Lenis, Recharts, Zustand (auth, theme, motion) + TanStack Query.
- **Backend**: Go 1.22 serverless functions on Vercel (`api/`), shared code in
  `pkg/` (`auth`, `cache`, `db`, `finance`, `replay`, `respond`). Only `main` deploys; no previews.
- **Data**: Neon Postgres through the pgbouncer pooler (pgx forced to
  `QueryExecModeSimpleProtocol` in `pkg/db`, pinned by a test); Upstash Redis
  over its HTTP REST API.

## Commands

```bash
npm start                  # root: Go API :3000 (cmd/server) + Vite :5173 (scripts/start-dev.sh)
go vet ./... && go test ./...
cd frontend && npm run lint && npm run test && npm run build   # test = vitest run
```

- `scripts/start-dev.sh` loads `.env.local`, otherwise falls back to the
  **shell's** `DATABASE_URL`, then to a local default. A shell that exports a
  production URL makes `npm start` (and any `psql "$DATABASE_URL"`) hit production.
- Migrations: `db/migration/V<n>__<name>.sql` (Flyway-style, applied in order
  with `psql`, no runner). Add a new file; never edit an applied one.
- `docker-compose.yml` is legacy (local Redis, missing `db/init`); not used by `npm start`.

## Backend rules

- One exported `Handler` per directory under `api/` (file name is free:
  `index.go`, `me.go`, `overview.go`). No `internal/` directory (Vercel wraps
  handlers in another module) and no `[param].go` filenames (Go rejects them).
- **Function budget**: Vercel Hobby allows 12 functions and `api/` has exactly 12.
  A new endpoint folds into an existing handler behind an `action`/`resource`/`id`
  query param plus a `vercel.json` rewrite — never a new directory.
- Every route goes into **both** `vercel.json` rewrites and `cmd/server/main.go`,
  or it works in production but not locally.
- Use `respond.Ctx()` for a request context with timeout. Errors go through
  `respond.Error(w, status, message)` with a Turkish message; validation is 400, not 500.

## Money and currency

- `finance.BaseCurrency` (TRY) is the currency of every total the API returns;
  prices stay in the instrument's own currency.
- A live quote's `Currency` is authoritative; the stored `currency` column is
  only a fallback when the quote could not be fetched.
- Historical values convert with `finance.RateSeriesToTRY` (per-day rate).
  `finance.SpotRatesToTRY` is only for "right now" figures like the portfolio summary.

## Frontend rules

- `@/` alias = `frontend/src`. Server state goes through the hooks in
  `hooks/useQueries.ts`; only the auth flow calls `services/authService` directly.
- **No hard-coded colours** — semantic tokens (`text-foreground`, `bg-card`,
  `border-border`, `text-success`, `text-danger`). Light mode is supported;
  `text-white` / `bg-white/10` break it. Chart colours come from
  `useChartPalette()` (re-reads CSS tokens on theme change; Recharts can't use classes).
- **One signature: the prices are a landscape** (24 Aralık 2026, after "çok mavi" and then
  "çok sade" were both rejected). `components/scene/`: real price histories drawn as
  layered ridges under a sun (light) or moon (dark). The nearest two ridges are the two
  shares, the ground visible between them is the difference, and the land stops at today.
  `RidgeChart` is the readable chart (ruler, labels, keyboard), `RidgeScene` the bare
  picture; geometry is in `lib/ridge.ts` (tested), colours are `--sky-*`, `--ink-*`, `--sun`.
- **Crisp, never foggy** (owner rule: "daha HD, net"): flat strata, no blur, mist, grain
  or soft edge in a scene, and the resting frame is painted at the screen's own pixels.
  Figures over land sit on a `bg-background` chip.
- **A scene is the page's one big thing**: landing, dashboard hero, compare result, auth
  and 404 have it. Lists, forms, settings and tables stay on the neutral ground; no
  scene behind a table, no second scene next to the first (the pair gallery is one set).
- **Colour has one job each** (`index.css`): **gold is the wish** (`--line-b`), **ink, silver in
  dark, is what you have** (`--line-a`). Green and red are gain and loss only, blue only the one main
  button (`--action`) and focus. Marks and navigation stay grey. No brown or grey-green in a scene.
- Scenes are painted with Canvas 2D (`scene/renderer.ts`, folds in `lib/folds.ts`, mixing in OKLab).
  The sun or moon is the time cursor. Nothing loops: frames run only while something moves.
- The wish in words comes from `lib/wish.ts` (`verdictOf`, `gapWords`, 1 % = "Fark etmezmiş") and the
  question of `/compare` from `lib/ask.ts` (address bar, last asked, stored wish). Don't add a second one.
- **Take away first**: one filled button per screen, one card per question. The
  dashboard is value, chart, market line and two lists; the rest has its own page.
- **The sentence is the form**: "Keşke 3 yıl önce THYAO yerine ASELS alsaydım" with
  `SentenceSlot` words that open pickers (`components/wish/`). Don't bring back a
  field grid for it. On Karşılaştır, closing a picker reruns only if a word changed.
- **One typeface**: Google Sans, self-hosted in `public/fonts` (400–700). A new
  family must contain ₺ and real tabular figures; many popular ones lack the sign.
  `text-xs` is 13px and `text-sm` 15px here. Headlines are one colour.
- The logo is `BrandLogo` (a K of two diverging paths); the PNGs, `favicon.svg`
  and `og.png` in `public/` are drawn from it, so change them together.
- Numbers: `Money`, `Percent`, `ChangeBadge`, `UnavailableValue` from
  `components/ui/value.tsx`, or `lib/format.ts`.
  - `formatPercent` / `formatSignedCurrency` add the sign — never prefix `+`.
  - Negative money is `−₺1.234` (U+2212), never `₺-1.234`.
  - A value that could not be fetched is `UnavailableValue`, never `0`.
- Symbol input is always `<SymbolSearch>` (keyboard nav, ARIA, typed-symbol commit).
- Destructive actions use `<ConfirmDialog>`. A failed query renders `<ErrorState>`,
  an empty result `<EmptyState>` — never an empty state on error.
- Pure logic in `src/lib/` has a Vitest suite (`src/lib/*.test.ts`). Anything
  touching a sign, a currency, a date boundary or Turkish casing gets a test —
  those are the four ways this app has actually been wrong.
- Turkish copy keeps its diacritics (`Canlı`, not `Canli`). Titles, buttons and
  menu items are Title Case, body copy sentence case. Never
  `text-transform: capitalize` (`i → I`, not `İ`).
- No "Ücretsiz" / price pitch in copy ("Hesap Oluştur", not "Ücretsiz Başla")
  and no hand-typed figures on the landing or auth pages: they read
  `useShowcase()` (`GET /api/compare`), the hero's demo query and the market overview.
- Shared parts before new ones: `SymbolRow` (every list of shares: `columns`,
  `actions`, spark), `SymbolMark`, `Panel`, `Segmented` (filters and ranges),
  `SortMenu`, `RangeBar`, `TargetChart`, `Sparkline`/`DuelLine`, `PairScene`.
- The sidebar takes 256px from `md` up, so an app page at 1024 has a phone-and-a-half
  of room: put side-by-side layouts at `xl`, not `lg`, and look at 768 and 1024 too.
- Compare legs come back per share in **TRY** with `startRate`/`endRate`; print a
  leg's own-currency price through `legPrice` (`lib/compare.ts`), never `$` + the raw value.
- Format with prettier `--single-quote --print-width 100 --trailing-comma es5`;
  the repo has no config, so a bare `prettier --write` rewrites every quote.

## Motion

- Primitives: `components/Motion.tsx` (`FadeIn`, `PageTransition`, `Reveal*`,
  `ScrollProgress`) and `components/fx/` (`SplitText`, `Magnetic`, `RouteFade`, `TopLoader`, …). Each renders plainly under `prefers-reduced-motion`;
  a new effect must too. Pointer effects are gated on `useFinePointer()`.
- No custom cursor or cursor companion (owner rule, every project): the
  `CursorFollower` ring was removed in October 2026; don't bring it back.
- `App.tsx` keys routes by *world* (`worldOf`: the app shell vs each public page).
  A world change is the short `RouteFade`; in-app navigation only plays
  `PageTransition` + CSS `page-stagger`.
- First-visit intro: `fx/Preloader.tsx` — two price lines that move together,
  then diverge; once per session, only on `/`, skipped by click/key or reduced
  motion, 4 s failsafe. `motionStore.introDone` holds the hero until it lifts.
- Loops only where they carry meaning (loaders, marquees, live dot) and must stop
  off-screen or under reduced motion.
- Landing order: `WishHero` → `RaceSection` (pinned, scroll raises five
  mountains) → pairs → `FeatureBento` → `Receipt` → FAQ → closing scene. The race drives
  `RidgeScene` through its `control` ref and moves labels by `transform`; keep React and
  layout out of its frames.
- Lenis (`useSmoothScroll`) is landing-only — never the app shell.
- An entrance must end on `transform: none` / no `filter`, or it traps
  `position: fixed` children.
- Pointer glow: add `data-spotlight` (`Card` already does); CSS
  draws it, fed by one listener in `GlobalPointerFx`.

## Environment

Names only (see `.env.example`): required `DATABASE_URL`, `JWT_SECRET` (32+ chars).
Optional: `DB_MAX_CONNS` (default 4), `UPSTASH_REDIS_REST_URL` +
`UPSTASH_REDIS_REST_TOKEN` (without them cache and auth rate limiting are off),
`FRONTEND_URL` (comma-separated allowed), `VITE_API_URL` (default `/api`).

## CI ve test (12 Aralık 2026)

GitHub Actions dakikaları kıt (hesap kotasının %90'ı 12 Aralık'ta doldu);
sahibinin bütün repolarında aynı kural.

- **Önce yerelde:** push'tan önce `go vet ./... && go test ./...` ve
  `cd frontend && npm run lint && npm run test && npm run build` geçer. CI
  hatayı ilk bulan yer değil, son kontrol.
- **Push başına bir koşu:** düzeltme commit commit gönderilmez; yerelde
  doğrulanır, tek push'la gider. Az ve büyük PR: iş küçük PR'lara bölünmez.
- **Tek iş akışı, tek iş:** `.github/workflows/ci.yml`; şekil kurulum
  (önbellekli) → lint/typecheck → birim testleri → build. Yeni test yeni
  iş akışı, iş ya da matrix değil, oraya adım olarak (çoğunlukla var olan
  `go test` / `npm test` içine) girer; yalnız gerçek bir davranışı
  koruyorsa, hızlıysa ve ağ/veritabanı istemiyorsa eklenir.
- Taslak PR'da koşmaz ("Ready for review" ile koşar). Yalnız belge
  değişince koşmaz. `main`de yalnız doğrudan push'ta koşar; PR'dan gelen
  birleştirme commit'inde PR'ın koşusu yeter.
