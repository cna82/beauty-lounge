# Beauty Lounge — Admin Redesign Progress

> Live tracker for the admin panel redesign + new features. Persian UI, RTL,
> Next.js 16 / React 19 / Tailwind v4 front-end, Laravel 13 / PostgreSQL back-end.

## 0. Baseline discovered

- **Repo**: `S:\Front-end\Sites\beautylounge` with `front-end/`, `back-end/`, `docs/`.
- **Front-end**: Next.js 16.5.1, React 19.3.1, Tailwind 4.3.3, shadcn/ui on `@base-ui/react`,
  TanStack Query/Table, RHF + Zod, Recharts, sonner, next-themes, jalaali-js, zustand, axios.
  Vazirmatn (self-hosted) + Geist Mono. RTL + OKLCH tokens already in `src/app/globals.css`.
- **Back-end**: modular monolith `app/Modules/*`, phone+OTP session auth (Sanctum SPA cookies),
  Spatie roles `admin|expert|customer`, REST under `/api/v1`. Money = integer Toman.
  Private `local` disk configured. OpenSpout (XLSX), Scramble (OpenAPI).
- A large uncommitted redesign pass (tokens, UI library, app shell, restyled pages) was already
  present and green before this pass started.
- **Local tooling**: `php` is not on PATH — use
  `C:\Users\Sina\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.4_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe`.
  `npm.cmd` is required. Tests run on sqlite `:memory:`.

## Legend
`[x]` done · `[~]` in progress · `[ ]` todo · `[!]` blocked / needs the owner

## Status — all planned steps done

### Foundation utilities (front-end) — DONE
- [x] `lib/digits.ts` — Persian/Arabic ⇄ Latin digits, digit-count + caret helpers
- [x] `lib/number-words.ts` — integer → Persian words up to trillion (~toman)
- [x] `lib/money.ts` — grouping, Persian formatting, parsing
- [x] `lib/validation.ts` — Iranian national ID (check digit), mobile, landline
- [x] `lib/format.ts` — Jalali short/weekday/month-year, percent, duration, today
- [x] `lib/uploads.ts` + `lib/form-errors.ts`, `lib/api-client.ts` helpers (field errors, Retry-After)
- [x] `ui/numeric-input.tsx` (`useNumericField`) — caret-safe Persian/Latin numeric input
- [x] `ui/money-input.tsx` — grouped, Persian digits, live "amount in words"
- [x] `ui/file-upload.tsx` — drag & drop, progress, thumbnail, replace/remove
- [x] `ui/image-lightbox.tsx` — full-size preview + download
- [x] `hooks/use-media-query.ts` — `useSyncExternalStore`, SSR-safe
- [x] `components/icons/beauty-icons.tsx` — custom SVG set (lotus, serum drop, face, leaf,
      stones, syringe, vial, stethoscope, face mask, laser, slimming + 5 personnel-type icons)
- [x] Jalali date picker v2 — month/year quick-select, Friday highlight, min/max,
      responsive bottom-sheet on mobile / popover on desktop, full keyboard nav

### Back-end — DONE
- [x] **Secure files** (`System` module): private disk, GD re-encode (EXIF strip), real MIME check,
      5 MB cap, random name, table `secure_files`, short-lived signed preview/download URLs,
      `throttle:uploads` rate limit
- [x] **Personnel** module: `personnel` + `personnel_phones` + `guarantors` + `guarantor_phones`,
      enum `PersonnelType`, `IranianNationalId` rule, digit normalization, `SalaryCalculator`
      (single source of truth), resource, factory + local seeder, soft delete, server-side
      search/filter/sort, default type ordering
- [x] **Notifications** module: database notifications with a unique `dedupe_key`,
      `ContractExpiryNotification` (Persian + Jalali body text), `notifications:contract-expiry`
      command scheduled daily, configurable 20-day window, renewal resets the cycle,
      list / unread-count / mark-read / mark-all endpoints
- [x] **Reports**: paginated customer report (+, `customers` CSV/XLSX export) and expert report
      with line/service filters + new-customers count
- [x] Rate limiters: `login` (5/min, phone+IP, 429 + Retry-After), `uploads` (10/min),
      `api` (120/min); all configurable in `config/beautylounge.php`
- [x] Tests (PHPUnit, 32 passing): salary formula, personnel CRUD per type, guarantor rules,
      national-ID validation, digit normalization, ordering, soft delete, secure upload + signed
      URLs + upload rate limit, contract-expiry notification + idempotency + renewal, notification
      API + IDOR, customer/expert reports, login rate limit
- [x] `pint` clean, `phpstan` (level 5) clean

### Front-end features — DONE
- [x] **Personnel**: list (search + type filter + server sort + pagination + mobile cards) and form
      (type-card selector, conditional fields, guarantor collapsible card, salary section with live
      sticky total, file uploads, server 422 → field errors), new/edit views, 3 routes, nav item
- [x] **Notifications**: bell popover with unread badge + polling + new-notification toast,
      full notifications page (filter, pagination, mark read/all), nav item
- [x] **Reports**: tabbed panel — Overview (existing) · Customers (filters, KPIs, table, export) ·
      Experts by line (line/service filters, KPIs, Recharts bar chart, table)
- [x] **Login**: two-panel desktop layout with an animated artistic SVG (lotus, serum drops, face
      contour, leaves, light particles), glass card on mobile, icon fields, OTP resend cooldown,
      429 lockout countdown, inline errors, full keyboard + autocomplete support

### Verification — DONE
- [x] Front-end: `typecheck`, `lint`, `test` (43), `build` — all green
- [x] Back-end: `php artisan test` (32), `pint`, `phpstan` — all green

## New packages added
**None.** Everything was built on the existing stack (recharts, lucide-react, @base-ui/react,
TanStack Query/Table, RHF+Zod, jalaali-js, sonner, next-themes). No new font either —
Vazirmatn + Geist Mono were already wired.

## Follow-up changes (owner feedback round 1)
- Personnel money fields: removed the "تومان" suffix inside the input (the words line under the
  field keeps the unit).
- Personnel form: removed the guarantor image upload field.
- Removed the "کارشناسان" (experts) admin section — nav item, `/admin/experts` pages and the
  `features/experts` module (backend endpoints kept for the visits expert selector).
- Scheduling redesigned: per-day full-time / part-time toggle, no breaks, typable 24h time
  inputs (`TimeField` is now a text field), and an "apply to all days" shortcut.
- New vector brand logo (`BrandMark` / `BrandLogo`) wired into the sidebar, mobile drawer, panel
  shell, loader, login and public header, plus `src/app/icon.svg` favicon (brand background).
- Dashboard KPI card: fixed the value/delta layout so the amount no longer collides with the
  "نسبت به هفتهٔ قبل" hint (value on its own line, delta/label wrap below).

## Follow-up changes (owner feedback round 2)
- **Theme toggle error fixed**: the dropdown section label (`Menu.GroupLabel`) was rendered
  outside a group, which Base UI rejects ("MenuGroupContext is missing"). It now lives inside the
  `DropdownMenuRadioGroup`.
- **Breadcrumb hydration error fixed**: the separator `<li>` was nested inside the item `<li>`
  (invalid HTML) in the page header and topbar; the separator is now a sibling.
- **Brand logo**: new vector `BrandMark` / `BrandLogo` rendered in the brand green `#21604e`
  (new `--brand` token) on a champagne (`bg-gold-gradient`) chip, wired into the sidebar, mobile
  drawer, panel shell, loader, login and public header. Favicon is now `src/app/icon.svg`.
- Verified in the in-app browser: dark↔light switch with zero console errors, dashboard KPI card,
  weekly schedule editor (full/part-time + typable times), and the personnel salary section.

## Manual checks for the owner
1. Run `php artisan migrate` (5 new migrations) and `php artisan db:seed` locally for sample personnel.
2. Set `UPLOAD_DISK`/`CONTRACT_EXPIRY_NOTICE_DAYS`/`RATE_LIMIT_*` in `.env` if you want non-defaults.
3. Schedule must run (`php artisan schedule:work` in dev) for the 20-day contract notifications.
4. Signed file URLs use `APP_URL`; in dev they point at `http://localhost:8000` (fine for `<img>`),
   in production they resolve to the same-origin `https://beautylounge.ir`.
5. Soft-deleted personnel keep their uploaded files (so restore works); files are only purged when
   replaced. Confirm this policy if you prefer hard deletion of files on delete.
6. `national_id` is unique across personnel including soft-deleted rows — re-adding a deleted
   person with the same national ID will be rejected until restored.
