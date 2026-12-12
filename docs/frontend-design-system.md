# Design System فرانت‌اند بیوتی لانژ

مرجع توکن‌ها، کامپوننت‌ها و قواعد UI/UX فرانت‌اند. تمام مقادیر طراحی از توکن‌های
`src/app/globals.css` مدیریت می‌شوند؛ از مقادیر پراکنده پرهیز کنید.

## ۱. توکن‌ها (globals.css)

| گروه | توکن‌ها | نکته |
|---|---|---|
| رنگ | `--background`, `--foreground`, `--card`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--gold` | برند: سبز `#445252` + طلایی `#b58a5e` |
| نمودار | `--chart-1..5` | فقط برای Recharts |
| سایدبار | `--sidebar*` | سبز تیره؛ متن روشن |
| Radius | `--radius` + `--radius-sm..4xl` | پایه `0.75rem` |
| Elevation | `--elevation-soft/elevated/floating` → یوتیلیتی `shadow-soft/elevated/floating` | در `.dark` بازتعریف می‌شود |
| Z-index | `--z-base/sticky/dropdown/overlay/modal/popover/toast` | به‌جای عدد جادویی: `z-[var(--z-popover)]` |
| Motion | `--duration-fast/base/slow`, `--ease-swift/smooth` | `prefers-reduced-motion` سراسری پشتیبانی می‌شود |
| Typography | `--text-display/title/heading/subheading/body/caption` | یوتیلیتی‌ها شامل line-height و weight هستند |

## ۲. تم روشن/تیره

- `next-themes` با `attribute="class"` و پیش‌فرض **روشن** (`enableSystem`).
- تعویض با `ThemeToggle` (کامپوننت بدون hydration mismatch؛ سوییچ آیکن با `dark:`).
- کلاس `.dark` متغیرها را بازتعریف می‌کند؛ یوتیلیتی `dark:` از `@custom-variant` استفاده می‌کند.

## ۳. کامپوننت‌های پایه (src/components)

**UI (`ui/`)**: shadcn/ui روی `@base-ui/react` (استایل `base-nova`، RTL).

**مشترک:**
- `data-table.tsx` — جدول با سه حالت (Loading/Empty/Error)، Skeleton، و **کارت موبایل**.
  نقش هر ستون با `cardRole: "title" | "detail" | "hidden"` (پیش‌فرض: ستون اول عنوان، بقیه ردیف جزئیات، ستون بدون header در فوتر کارت).
- `pagination.tsx` — صفحه‌بندی شماره‌دار با پنجره‌بندی و RTL صحیح.
- `list/search-input.tsx` — فیلد جستجوی استاندارد.
- `list/list-toolbar.tsx` — ردیف ابزار لیست (جستجو/فیلتر/اکشن).
- `states/error-state.tsx`، `states/loading-skeletons.tsx` — ErrorState و PageSkeleton/TableRowsSkeleton.
- `page-header.tsx`, `empty-state.tsx`, `confirm-dialog.tsx`, `theme-toggle.tsx`.
- `jalali-date-picker.tsx` — تقویم جلالی؛ ARIA (`role=dialog`, `aria-expanded`, `aria-current`) و ناوبری کلیدی (جهت‌ها/Home/End/PageUp/PageDown).
- `native-select.tsx`, `time-field.tsx`.

## ۴. Route States (Next.js App Router)

- `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx`, `app/global-error.tsx`.
- `app/(admin)/admin/loading.tsx`, `app/(admin)/admin/error.tsx`.
- `error.tsx` در Next 16 پراپ `retry` (پایدار) دریافت می‌کند.

## ۵. RTL و فارسی

- `dir="rtl"` روی `<html>`؛ فونت وزیرمتن.
- Logical properties: `ms/me`, `ps/pe`, `start/end`, `border-e/s`.
- اعداد و تاریخ: `src/lib/format.ts` (`Intl` فارسی + تقویم جلالی، timezone `Asia/Tehran`).

## ۶. وب‌سایت عمومی

- `src/config/site.ts`: نام، توضیح، URL و سه لاین خدمات.
- صفحات عمومی (وب‌سایت) در گروه `(public)` ساخته می‌شوند تا از پنل‌ها جدا بمانند.

## ۷. تست

- **Vitest + React Testing Library** (jsdom). `vitest.config.mts` + `vitest.setup.ts`.
- اجرا: `npm test` (یک‌بار) و `npm run test:watch`.
- تست‌های دود در `src/**/*.{test,spec}.{ts,tsx}`.

## ۸. کیفیت کد

`npm run typecheck` · `npm run lint` · `npm run test` · `npm run build` — همه باید سبز باشند.
