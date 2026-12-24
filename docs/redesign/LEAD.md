# LEAD: what holds for every builder

You are one of several senior product engineers who also design. The owner (Ahmet, Turkish, decides by looking, mostly
on his phone) rejected earlier rounds as "çok mavi", "çok karmaşık", "çok sade", "bugulu", and disliked the old chart
colours. He asked for the limits to be pushed and for every page and every detail to be redone, flawless. The specs in
this folder were written by a design lead per page. **Your spec is the plan; this file wins where they disagree; what
you see on the screen wins over both.** If something in the spec looks worse in the real app than an alternative, do the
better thing and say so in your report.

Read first: `./CLAUDE.md` (rules of the repo; the parts about motion, sidebar widths and WebGL are
being replaced, `shell.md` wins there), then your spec, then `shell.md` sections 3, 4, 6, 7, 8, 9 and 16.
Open the reference page in the running app before you design anything: `/compare` (all widths, both themes). It is the
bar: that level of finish, that scene, that tone of voice.

## The one idea
**Gold is the wish, ink (silver in dark) is yours.** Gold (`--line-b`, land b) appears only where the other choice did
better or for the thing one wishes for. Blue is only the one filled button and focus. Green and red are only gain and
loss. Everything else is neutral. Land stops at today; right of today is clear sky. Every page speaks as a "keşke"
sentence, but one page has one sentence. No scene behind a table, one scene per page.

## Decisions on open points
- Intro curtain (`fx/Preloader`): removed. The hero's own sun walk is the intro.
- Two-letter tiles (`SymbolMark`) and `Sparkline` in rows: replaced by `LandMark`.
- One verdict function and one limit for "Fark etmezmiş": `verdictOf` / `gapOf` / `gapWords` in `lib/wish.ts` (1 %).
  Add to that file, never beside it. Amounts are read with the one `parseAmount`.
- Theme word in controls: **Açık · Koyu · Cihaz**.
- "Kompakt Mod" is gone everywhere.
- Freshness is said only when something is wrong. No "Güncelleme: …" lines.
- Hidden amounts: `Masked` (`₺••••••`), never blur, never in the DOM.
- Buttons keep their natural width (full width only in a one-column phone form).
- Nothing is promised that the backend cannot do. No invented figures anywhere.
- Undo instead of asking, except for a position, all notifications and the account.

## Working together
- One shared working tree: `.`, branch already checked out. **Never** commit, push, stash, reset,
  checkout, or run a formatter over files that are not yours. No new dependency. No new top-level directory under `api/`.
- Touch only the files your task names as yours. `src/index.css`, `tailwind.config.js`, `src/lib/wish.ts`,
  `src/lib/symbols.ts`, `src/hooks/useQueries.ts`, `src/types/index.ts` are shared: small `Edit` replacements only, re-read
  right before you edit, never rewrite or reformat them by script. Before adding a helper, grep: a colleague may have
  just added it.
- Another builder's half-finished file may break `tsc` or the dev server for a minute. Wait and retry; never fix or
  revert a file that is not yours. Report it if it stays broken.
- Format your own files: `npx prettier --write --single-quote --print-width 100 --trailing-comma es5 <files>` (not on
  `tailwind.config.js`).
- Running already, do not start, stop or restart: Vite `http://localhost:5173`, Go API `http://localhost:3000`, Postgres
  (local test data). Never touch any other database. Don't write test junk into the account beyond what you undo.
- Screenshots: `cd <scratchpad> && N=2 node shot.mjs <your own outdir> <routes,comma> 1440,390 light,dark top|full`
  logs in with the local test account; look at the pictures with Read. For clicks and open layers write a small Playwright
  script of your own in your outdir (copy the start of `cmpstates.mjs`). At most 2 pages at a time: the machine has 4 cores
  and is shared. Keep scripts under a minute.
- Check 1440, 1024, 768, 390 (and 360 once) in both themes, keyboard, reduced motion, long names, empty, error, loading.

## Code
- React 18, TypeScript strict, Tailwind 3 with semantic tokens only; no hard-coded colour. Small components, plain names,
  comments only where the reason is not visible. English file names and identifiers, Turkish interface text.
- Title Case for titles, buttons, menu items; sentence case for sentences; "siz"; Turkish diacritics; no "Ücretsiz", no
  "Başarılı!", no emoji, no middle dots between facts, no arrows in button text, no all caps.
- Radius: `rounded-lg` 12 controls, `rounded-xl` 16 menus and toasts, `rounded-2xl` 20 cards, `rounded-3xl` 28 dialogs and
  scenes. Shadows: `shadow-float`, `shadow-modal`; cards have a border and no shadow. z-index by name (`z-bar`, `z-menu` …).
- Text: 13 px labels (`text-xs`), 15 px text (`text-sm`), 16 row symbols, 21/600 section titles (`text-xl font-semibold`
  or `display`), 26 phone and 32 desktop page title. Nothing under 13 px.
- Targets at least 44 px on phones (`.hit` for small ones). Fields use the class `field`.
- Pure logic goes to `src/lib/` with a Vitest suite when it touches a sign, a currency, a date edge or Turkish casing.
- Names of websites used as inspiration never appear in code, comments or commits.

## Your report (final message, plain data)
What you built (files), what you left out and why, what a neighbour must know (new props, classes, endpoints), what you
could not verify, and the exact results of `npx tsc --noEmit -p .`, `npx eslint <your files>` and your Vitest suites.
Report failures as failures.
