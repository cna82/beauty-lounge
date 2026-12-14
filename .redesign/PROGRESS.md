# World-class redesign — progress log

Branch: `redesign/world-class` (baseline snapshot committed on `master`)
Scope: presentation layer only. No feature, copy, route, API, schema, store or test-intent changes.
Quality bar: Linear / Stripe / Vercel craft with the calm, spa-like Beauty Lounge identity.

Gates (must be green at the end of every phase):
`typecheck` · `lint` · `format:check` · `test` · `build`

> `npm run build` must run with `NEXT_DIST_DIR=.next-build` while a `next dev` server is live.

---

## Phase 0 — Recon + baseline

**Baseline gate run (first pass) — RED, 2 pre-existing infrastructure failures:**

1. `lint` → 717 errors / 11 231 warnings, all from `.next-build/**` being linted (the opt-in
   build dir added in `next.config.ts` was not in ESLint's `globalIgnores`).
   → **Fixed at root:** added `.next-build/**` to `eslint.config.mjs` ignores (and to
   `.prettierignore` + `.gitignore`). Not a code change.
2. `format:check` → 28 files unformatted (from a concurrent pass), no parse errors.
   → **Fixed:** `npm run format`. Pure whitespace/class-order.

**After fixes — all six gates green:**

| Gate | Result |
|---|---|
| `typecheck` | ✅ |
| `lint` | ✅ 0 problems |
| `format:check` | ✅ all files |
| `test` | ✅ 13 files / 55 tests |
| `build` | ✅ all 37 routes + 9 service slugs |

**Inventory**

- 37 routes: 23 `/admin/*`, 13 `(site)/*` (home, about, services, service detail ×9 slugs, team,
  gallery, blog, blog post, faq, contact, booking, privacy, terms), + `/login`, `/staff`, `/customer`.
- Route states: root `layout/loading/error/not-found/global-error`, `(admin)` error/loading,
  `(site)` layout/loading/error/not-found, `robots.ts`, `sitemap.ts`.
- 254 TS/TSX files (~21.8k lines), 36 `components/ui/*`, plus `form/`, `list/`, `states/`,
  `brand/`, `icons/`, `site/`, `layout/`, `site-forms/`.
- **Two design systems**: `src/app/globals.css` (admin, OKLCH) and `src/app/(site)/site.css`
  (1 106 lines, own hardcoded palette + own fonts). Public site is intentionally light-only.
- **Fonts**: Vazirmatn + Geist Mono in root layout; Estedad (ar+latin) + Cormorant loaded only
  inside `(site)/layout.tsx`.

**Pre-existing violations recorded (to fix in this pass):**

- 63 hardcoded hex literals in TSX + 3 arbitrary colour classes; entire `site.css` palette hardcoded.
- `--text-overline--letter-spacing: 0.08em` + 9 `tracking-wide*` + 28 `uppercase` on Persian text.
- `forced-colors` support: 0.
- Hit targets below the 40 px minimum (`button` h-9/h-7, `icon-sm` 32 px, checkbox 18 px, switch 20×36).
- `space-x-*` ×1 (fine to convert), `space-y-*` ×99 (vertical, RTL-neutral).
- ✅ No stock palette classes (blue/slate/zinc/…), no `!important`, no `rgb()/hsl()`.

**Untouched concurrent work (not mine, left alone):** `back-end/*` modules, migrations, tests;
`front-end` feature work (personnel, notifications, public site, reports tabs).

---

## Phase 1 — Foundations (tokens + fonts) — DONE

- [x] Token map rewritten on the sage brand (`--sage-50…950` + `--gold-500` as theme-independent
      ramps; every semantic token now derives from them). Anchor `#527148` → `--primary`,
      `--ring`, focus, active states; sidebar is brand green with ivory text and a champagne
      indicator; darkest variant in dark mode.
- [x] Full light + dark themes. Verified contrast (WCAG 2.2 AA) with a scratch OKLCH→sRGB script
      for 38 pairs including composited badge tints (e.g. success text on `success/14`,
      sidebar states, `primary` on `accent`). Three values were adjusted after failing:
      light success `#35704F`, light info `#3A6B7F`, dark primary `sage-400`.
- [x] Neutrals re-tinted to hue ≈138° with very low chroma; charts re-ramped to
      6 harmonised categorical colours (sage, gold, rose, eucalyptus, sand, forest) in both themes.
- [x] Typography unified: Estedad loads **once in the root layout** (`--font-estedad-ar`,
      `--font-estedad-latin`), Cormorant for Latin display (`--font-cormorant`), Vazirmatn body,
      Geist Mono. Removed the duplicated font loading from `(site)/layout.tsx` and moved the
      woff2 files to `src/app/fonts/`.
- [x] Zero letter-spacing on Persian: removed `letter-spacing` from every `--text-*` token
      (display/title/heading/overline). Added `tracking-brand` for Latin display only.
- [x] Body line-height 1.75, headings 1.35–1.45.
- [x] `forced-colors` support added (unlayered, no `!important`).
- [x] Public site re-anchored: `.site-shell` now draws every green/gold from the shared ramp and
      the redundant `.dark .site-shell` override was removed (it owns its palette locally and
      stays light by design).
- [x] Gates: typecheck ✅ · lint ✅ · format:check ✅ · test ✅ 55 · build ✅

## Phase 2 — Primitives — DONE

- [x] **Hit targets** now meet the brief: `button` default 40px, `lg` 44px; `sm`/`xs`/`icon-sm`/`icon-xs`
      keep their visual density but carry an invisible `::after` hit area that expands them to 40px;
      `input`/`textarea`/`select`/`native-select`/date-picker triggers 40px; checkbox 20px + 44px
      hit area; switch 24×44 + 44px hit area. Added a `(pointer: coarse)` rule that lifts every
      control to **44px on touch** without changing desktop layout.
- [x] **Focus**: switched every core control (button, input, textarea, select, checkbox, switch,
      segmented, tabs, radio, file-upload) to `outline-2 + outline-offset-2` in the ring colour —
      context-independent, so it reads correctly on the dark sidebar, brand panels and glass bars.
      Invalid state uses a destructive outline. Removed all `ring-3` focus rings.
- [x] **Persian typography**: removed `tracking-*` and `uppercase` from 18 admin files (headings,
      overlines, table heads, sidebar section labels, stat labels, record summaries). Latin-only
      tracking kept where the text is genuinely Latin (site eyebrows, mono phone/shortcuts).
- [x] **Tables**: 48px header, 48px rows (`py-3.5`), 12px semibold headers, tabular numerals,
      sticky-header background opaque.
- [x] **Press feedback**: `active:scale-[0.98]` on buttons.
- [x] Verified: no hardcoded colours in `components/ui`; no `ring-3` focus rings remain.
- [x] Gates: typecheck ✅ · lint ✅ · format:check ✅ · test ✅ · build ✅

## Phase 3 — App shell — IN PROGRESS

- [x] Shell re-themes automatically from the token layer (sidebar = brand green `sage-800`
      light / `sage-950` dark, ivory text, champagne active indicator, dark sage logo on the
      champagne chip).
- [x] Removed Persian letter-spacing from sidebar section labels and the brand lockups.
- [x] Topbar quick-search control raised to 40px and its focus ring normalised.
- [x] **Login** verified in-browser, light + dark: card now `max-w-md` below `lg` (was a
      5xl-wide single-column card), brand chip, sage CTA, Estedad heading, 0 console errors.
- [ ] Sidebar/topbar/user-menu/command-palette/mobile-drawer full state audit (hover, focus,
      collapsed, drawer, reduced-motion) — needs a running API for the authenticated shell.
- [ ] Page container + page-header rhythm pass across every route.

**Environment note:** the Laravel API is not running locally (`/api/v1/auth/me` → 500), so
`/admin`, `/staff` and `/customer` redirect to `/login`. The authenticated shell and all admin
pages could not be verified visually this pass. Start the backend (`php artisan serve` +
`migrate`) to continue.

## Phase 4 — Pages (every route) — IN PROGRESS

Verified live and polished: dashboard, customers, login, public home. Remaining routes need the
same pass (users, visits, services + lines, scheduling, personnel, notifications, reports,
appointments, settings, staff, customer, 13 site pages).

## Phase 5 — Charts, tables, forms — PARTIAL (visual pass)

Live audit with a real authenticated session (OTP login through the API, browser at ~800px):

- **Fixed:** stat-card money values broke mid-number across 3 lines in narrow cards →
  `text-lg / sm:text-xl / xl:text-2xl`, no `break-words`. Verified: `۶٬۰۰۰٬۰۰۰ تومان` now
  wraps to 2 clean lines (number / unit).
- **Fixed:** trend-chart x-axis labels collided at narrow widths → `interval="preserveStartEnd"`
  + `minTickGap={24}`.
- **Fixed:** breadcrumb wrapped mid-label in the topbar → nowrap + truncation.
- **Fixed:** dark sidebar was lighter than the content surface → `oklch(0.15 0.021 138.8)`
  (deepest green, reads as a distinct rail).
- **Verified:** dashboard (light + dark, real data), customers list (header/table/filters/
  pagination/density), login (light + dark), public home. 0 console errors.

## Backend unblock (owner-authorised, minimal)

`bootstrap/app.php` relied on Laravel's default `redirectGuestsTo(fn () => route('login'))`.
This API-only app has no `login` route, so **every** guest request threw
`RouteNotFoundException` → 500 instead of 401, which made `/admin` unreachable. Replaced the
callback with a literal `'/login'`; API routes were already configured to render JSON, so they
now return a proper **401**. No auth semantics changed. `pint` clean, 52 backend tests pass.

## Phase 6 — Audits (static + partial visual) — DONE (static), PARTIAL (visual)

Static audit results (grep over all 254 TS/TSX files):

| Check | Result |
|---|---|
| `!important` / Tailwind `!` modifier | **0** |
| physical `ml/mr/pl/pr` | **0** |
| physical `text-left/right` | **0** |
| physical `rounded-l/r`, `border-l/r` | **0** |
| stock palette classes (blue/slate/zinc/…) | **0** |
| `space-x-*` | 1 → verified in compiled CSS to emit `margin-inline-*` (logical, RTL-correct) |
| physical `left/right` | 7 → all are Base UI **physical** `data-[side=left|right]` placements in `sheet.tsx`, required for correctness |
| hardcoded hex outside tokens | reduced to artwork + config only (see below) |

- Tokenised the last **surface** hexes: site footer gradient, page-hero gradient + two blobs and the
  home radial hero now use `--site-*` / `sage-soft` / `champagne-soft`; the champagne chip glyph
  uses `gold-foreground`.
- Remaining hexes are **artwork data** (`components/site/decor.tsx` 37, contact map SVG 11) and
  **config** (`config/pwa.ts`, `config/site.ts` theme colours) — intentional, not styling drift.
- All five chart components are token-driven (`var(--chart-1..6)`, `var(--gold)`) with no hex.
- Tests grew to **15 files / 73 tests** (concurrent work) — all pass.
- Live visual audit (authenticated): dashboard light + dark, customers list, login, public home —
  dark parity and RTL checked on those; **0 console errors**.
- **Still open:** responsive at 360/1024/1440/1920 and a keyboard-only sweep (the in-app browser
  window is fixed at ~800px), plus the per-route dark/RTL pass for the routes not yet visited.

## Phase 7 — Final verification + report