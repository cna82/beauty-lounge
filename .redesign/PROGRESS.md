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

## Phase 1 — Foundations (tokens + fonts)

- [ ] Token map rewritten to the sage brand (`#527148`), light + dark, all contrast pairs verified
- [ ] Sage 50–950 scale, gold `#C6AA5D` + text-safe gold, rose destructive, eucalyptus success,
      amber warning, teal info
- [ ] Neutrals re-tinted to hue ≈138°, chart ramp (6 colours, both themes), green-tinted elevation
- [ ] Estedad moved to the root layout (`--font-estedad`), Cormorant for Latin display,
      Vazirmatn body, Geist mono
- [ ] Zero letter-spacing on Persian; `forced-colors` block
- [ ] Gates green

## Phase 2 — Primitives
## Phase 3 — App shell
## Phase 4 — Pages (every route)
## Phase 5 — Charts, tables, forms
## Phase 6 — Audits (dark / RTL / responsive / a11y / perf)
## Phase 7 — Final verification + report