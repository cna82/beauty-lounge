# Beauty Lounge — Public Showcase Site Progress

> Route-group showcase inside the existing Next.js app + Laravel public endpoints.
> Admin panel (`/admin`, `/login`, `/staff`, `/customer`) stays untouched and green.

## Status

- [x] Baseline read: Next 16.5.1 (cacheComponents + partialPrefetching), React 19, Tailwind v4,
      Laravel 13 modular monolith, existing beauty icons/brand, Jalali picker, RTL tokens.
- [x] Fonts added: Estedad Variable (display), Vazirmatn (body, already present), Cormorant Garamond
      (Latin editorial accents). Self-hosted in `src/app/(site)/fonts/`, loaded with `next/font/local`.
- [x] Foundation: `(site)` route group, scoped palette + typography (`site.css`), reveal/motion primitives.
- [x] Config/content: `src/config/site.ts` (placeholders), `services.ts`, `content.ts`, `blog.ts`, `booking.ts`.
- [x] Header (sticky, mega menu, active bubble, a11y mobile drawer) + footer + floating mobile bar.
- [x] Home page (animated hero, services, why-us, process, before/after, team, testimonials, FAQ, CTA).
- [x] Inner pages: services list/detail, about, team, gallery, blog list/detail, FAQ, contact, booking.
- [x] Utility pages: privacy, terms, site 404/error/loading.
- [x] Forms: contact + multi-step booking (Jalali calendar, zod, RHF, toast, API).
- [x] Backend: public services endpoint, lead requests (contact/booking), rate limit, honeypot,
      admin notification + admin list (read/unread), tests.
- [x] SEO: metadata helpers, JSON-LD, sitemap, robots, canonical, OG image.
- [x] Verification: lint, typecheck, test, build; backend `php artisan test` + `pint`.
- [x] Polish: ~1000px desktop + drawer checks, reduced motion, focus states, no horizontal overflow.

## Decisions

- Keep the site fully static where possible. Backend service prices are fetched through a cached
  server helper with a static-config fallback, so `next build` never depends on a running Laravel.
- No animation framework: CSS transforms/opacity + one IntersectionObserver reveal controller.
  This keeps the client bundle small and SSR-safe. Dynamic routes export `instant = false` because
  their static `params` are validated by Next's instant-navigation checker otherwise.
- All unknown real-world facts live in `src/config/site.ts` with `TODO(owner)` comments.
- Testimonials/team photos are explicitly presented as placeholders until real, consented content
  is supplied. No fabricated medical claims, stats, certificates or doctor identities.
- Unmatched URLs are handled by the root `app/not-found.tsx`; `notFound()` thrown inside the site
  renders the richer `(site)/not-found.tsx` with header/footer. A `(site)/[...rest]` catch-all was
  tried and removed: Next 16.5 rejects static metadata for a catch-all page that only calls
  `notFound()` (`blocking-prerender-metadata-runtime`), and the root boundary already covers it.
- Page transitions animate opacity only: a persistent transform on `.site-page` would turn
  `position: fixed` lightbox dialogs into container-relative panels.

## Routes

Public (`src/app/(site)`): `/`, `/services`, `/services/[slug]`, `/about`, `/team`, `/gallery`,
`/blog`, `/blog/[slug]`, `/faq`, `/contact`, `/booking`, `/privacy`, `/terms`, plus `loading`,
`error` and `not-found` boundaries. Sitemap/robots are generated from the same config.

## Public API (Laravel)

- `GET  /api/v1/public/services` — showcase price enrichment (cached on the Next side, config fallback).
- `POST /api/v1/public/contact-messages` — validated contact lead + admin notification.
- `POST /api/v1/public/booking-requests` — validated booking lead + admin notification.
- Shared `public-forms` limiter: 5 requests/hour/IP, Persian 429. Honeypot fields accept silently
  (HTTP 201) without persisting. Persian/Arabic digits are normalized; Iranian mobiles validated.
- Admin inbox API (`/api/v1/admin/public-inbox`) exists for list/read/unread/status; not yet wired
  into an admin screen.

## Verification log

- `npm run lint` — clean.
- `npm run typecheck` — clean (strict TypeScript, no `any`).
- `npm run test` — 13 files, 55 tests passing (schemas, header/menu logic, existing app tests).
- `npm run build` — production build succeeds (56 routes; run with `NEXT_DIST_DIR=.next-build` beside
  the dev server). `tsconfig.json` restored after the build's automatic `.next-build` includes.
- `php artisan test --compact` — 50 tests, 179 assertions passing.
- `vendor/bin/pint --dirty` — clean.
- Browser pass: home, services list/detail, gallery + lightbox, contact, booking, about, team, blog
  list/detail, FAQ, `/nope` 404; zero hydration/console errors; no horizontal overflow at ~1000px.
- End-to-end: contact and booking submissions succeed, Persian digits normalize, validation errors
  render in Persian, toast/success states work, rate-limit 429 verified. Test rows were deleted;
  the single real user booking was left untouched.

## Owner placeholders (all in `src/config/site.ts` unless noted)

- [ ] Headline/tagline confirmation (`tagline`, `heroTitle`, `heroLead`).
- [ ] Phone, mobile, WhatsApp, email, address, postal code, map link/embed, parking note.
- [ ] Opening hours, closed-day policy, Friday policy.
- [ ] Real social profile URLs (Instagram, WhatsApp, Telegram, Eitaa).
- [ ] Optional trust badges (empty hides the row).
- [ ] Legal entity/registration details (reviewed by a lawyer).
- [ ] Editorial photos: set `images.hero/about/clinic/team` to real paths to switch the designed
      SVG placeholders to `next/image`.
- [ ] Team names/roles/portraits in `src/config/content.ts` (`TODO(owner)`); `null` keeps role cards.
- [ ] Service prices/durations verified with the clinic before publishing.
- [ ] `NEXT_PUBLIC_SITE_URL` / `siteConfig.url` for the live domain.

## Notes / constraints

- `npm install` without `--legacy-peer-deps` fails ERESOLVE (Vitest 5 expects `@types/node` >= 22,
  project pins `^20`). Existing installs are fine.
- Dev servers: Next `http://localhost:3000`, Laravel `http://127.0.0.1:8000`; dev rewrites `/api/*`.
- Backend PHP binary is not on PATH in this environment; run it from the WinGet PHP 8.4 package.
