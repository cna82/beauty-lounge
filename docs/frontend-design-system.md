# Design System فرانت‌اند بیوتی لانژ

مرجع توکن‌ها، کامپوننت‌ها و قواعد UI/UX فرانت‌اند. تمام مقادیر طراحی از توکن‌های
`src/app/globals.css` مدیریت می‌شوند؛ از مقادیر پراکنده (hex، عدد جادویی) پرهیز کنید.

## ۱. توکن‌ها (globals.css)

رنگ‌ها در فضای **OKLCH** تعریف شده‌اند تا مقیاس روشنایی درست و کنتراست قابل‌اتکا باشد.
Lightning CSS در بیلد آن‌ها را به معادل sRGB تبدیل می‌کند.

| گروه | توکن‌ها | نکته |
|---|---|---|
| برند | `--primary`, `--primary-foreground`, `--gold`, `--gold-foreground` | سبز عمیق جید `#21604e` + شامپاینی `#b68a54` |
| سطوح | `--background`, `--foreground`, `--card`, `--popover`, `--surface-1..3` | `surface-*` برای سطوح لایه‌ای |
| خنثی | `--secondary`, `--muted`, `--accent` + `*-foreground` | |
| معنایی | `--success`, `--warning`, `--info`, `--destructive` + `*-foreground` | همه با کنتراست ≥ AA |
| نمودار | `--chart-1..6` | فقط برای Recharts |
| سایدبار | `--sidebar`, `--sidebar-foreground`, `--sidebar-muted-foreground`, `--sidebar-primary/accent/border/ring` | سبز تیره در هر دو پوسته |
| Radius | `--radius` (0.75rem) + `--radius-sm..4xl` | مشتق‌شده و یکنواخت |
| Elevation | `--elevation-2xs/xs/soft/elevated/floating/brand` → `shadow-2xs/xs/soft/elevated/floating/brand` | در `.dark` بازتعریف می‌شود |
| Z-index | `--z-sticky/dropdown/overlay/modal/popover/toast` | به‌جای عدد جادویی: `z-[var(--z-popover)]` |
| Motion | `--duration-instant/fast/base/slow`, `--ease-swift/smooth/spring` | `prefers-reduced-motion` سراسری |
| Typography | `--text-display/title/heading/subheading/body/caption/overline` | شامل line-height و weight |

یوتیلیتی‌های اختصاصی: `glass`, `glass-strong`, `hairline`, `bg-brand-gradient`, `bg-gold-gradient`,
`text-gradient-brand`, `bg-dot-grid`, `tabular`, `animate-content-enter`, `animate-pop-in`,
`animate-rise-in`, `animate-drift`, `animate-shimmer`, `stagger-in`.

**فونت:** وزیرمتن (variable، self-host در `src/app/fonts/` با `next/font/local`) به‌عنوان فونت اصلی،
Geist Mono برای اعداد/کد/جدول. اعداد جدول‌ها با `tabular-nums` رندر می‌شوند.

## ۲. تم روشن/تیره

- `next-themes` با `attribute="class"`، پیش‌فرض **روشن** و `enableSystem`.
- `.dark` همهٔ متغیرها را بازتعریف می‌کند (فقط معکوس نیست؛ اختصاصی طراحی شده).
- `ThemeToggle` سه‌حالته (روشن/تیره/سیستم) و از View Transitions API برای گذار نرم استفاده می‌کند.
- کنتراست تمام جفت‌های متن/پس‌زمینه با WCAG AA (≥ ۴.۵:۱) بررسی شده است.

## ۳. کامپوننت‌های پایه

**UI (`src/components/ui/`)**: shadcn/ui روی `@base-ui/react` (استایل `base-nova`، RTL).
`button` (واریانت + `loading`)، `input`, `textarea`, `label`, `checkbox`, `radio-group`,
`switch`, `select`, `native-select`, `badge` (متن/طلایی/موفق/هشدار/اطلاع)، `avatar`, `card`,
`tabs`, `segmented`, `tooltip`, `dialog`, `alert-dialog`, `sheet`, `dropdown-menu`, `popover`,
`alert`, `progress`, `breadcrumb`, `pagination`, `skeleton`, `stat-card` (+ `Sparkline`), `sonner`.
ورودی‌های عددی/مبلغی: `numeric-input` (`useNumericField`) و `money-input` (جداکنندهٔ سه‌رقمی، ارقام فارسی،
متن مبلغ به حروف، نگه‌داشتن مکان نشانگر). آپلود: `file-upload` (کشیدن‌و‌رها، نوار پیشرفت، thumbnail،
جایگزینی/حذف) + `image-lightbox` (نمایش بزرگ و دانلود از لینک امضاشده).

**آیکون‌های سفارشی (`src/components/icons/beauty-icons.tsx`)**: مجموعهٔ SVG با هندسهٔ lucide
(نیلوفر، قطرهٔ سرم، خطوط چهره، برگ، سنگ ماساژ، سرنگ/ویال، گوشی پزشکی، ماسک صورت، لیزر، لاغری) و
آیکون هر نوع پرسنل (منشی/اوپراتور/دکتر/فیشیال/لاغری).

**فرم (`src/components/form/form-layout.tsx`)**: `FormSection`, `FormField`, `FormActions`
(نوار ذخیرهٔ چسبان). همهٔ فرم‌ها از همین سه کامپوننت استفاده می‌کنند.

**مشترک:**
- `data-table.tsx` — جدول با سه حالت (Loading/Empty/Error)، هدر چسبان، تغییر تراکم ردیف‌ها،
  نوار عنوان/ابزار، و **کارت موبایل**. نقش هر ستون با `cardRole: "title" | "detail" | "hidden"`
  (پیش‌فرض: ستون اول عنوان، بقیه ردیف جزئیات، ستون بدون header در فوتر کارت).
- `list/search-input.tsx` (آیکن + پاک‌کردن)، `list/filter-panel.tsx` (`FilterPanel`, `FilterField`, `ActiveFilters`).
- `states/error-state.tsx`, `states/loading-skeletons.tsx`, `states/coming-soon.tsx`.
- `page-header.tsx` (با breadcrumb)، `record-summary.tsx`، `empty-state.tsx`، `confirm-dialog.tsx`،
  `theme-toggle.tsx`، `jalali-date-picker.tsx`، `time-field.tsx`.

**پوستهٔ اپ (`src/components/layout/`)**: `admin-shell.tsx` (سایدبار جمع‌شو + دراور موبایل + توپ‌بار)،
`sidebar.tsx`, `topbar.tsx`, `nav-config.ts` (منبع یگانهٔ ناوبری و breadcrumb)،
`command-palette.tsx` (⌘K/Ctrl+K)، `user-menu.tsx`, `notifications-popover.tsx`,
`use-sidebar-collapsed.ts`, `panel-shell.tsx` (برای پنل‌های کارشناس/مشتری).

## ۴. Route States (Next.js App Router)

- `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx`, `app/global-error.tsx`.
- `app/(admin)/admin/loading.tsx`, `app/(admin)/admin/error.tsx`.
- `error.tsx` در Next 16 پراپ `retry` (پایدار) دریافت می‌کند.
- صفحاتی که به دادهٔ کلاینتی نیاز دارند با `export const instant = false` علامت‌گذاری می‌شوند.

## ۵. RTL و فارسی

- `dir="rtl"` روی `<html>`؛ `DirectionProvider` از Base UI در ریشه.
- Logical properties: `ms/me`, `ps/pe`, `start/end`, `border-e/s`, `text-start/end`.
- آیکن‌های جهت‌دار (chevron) در RTL آینه می‌شوند؛ چیدمان تقویم و نمودارها RTL-aware است.
- محتوای LTR (ایمیل، کد، تلفن، نامک) با `<bdi dir="ltr">` ایزوله می‌شود.
- اعداد و تاریخ: `src/lib/format.ts` (`Intl` فارسی + تقویم جلالی، timezone `Asia/Tehran`).
  ورودی/خروجی API همیشه ISO میلادی می‌ماند؛ تبدیل فقط در لایهٔ نمایش.

## ۶. وب‌سایت عمومی

- `src/config/site.ts`: نام، توضیح، URL و سه لاین خدمات.
- صفحهٔ اصلی در `src/app/page.tsx` (هدر شیشه‌ای، هیرو، کارت لاین‌ها، نوار مزیت‌ها، فوتر).

## ۷. تست

- **Vitest + React Testing Library** (jsdom). `vitest.config.mts` + `vitest.setup.ts`.
- اجرا: `npm test` (یک‌بار) و `npm run test:watch`.
- تست‌ها در `src/**/*.{test,spec}.{ts,tsx}` (کامپوننت‌های پایه: Button/Checkbox/StatCard/Segmented/
  DataTable/Pagination/EmptyState/ErrorState + helperهای فرمت).
- helperهای جدید نیز تست دارند: `lib/foundation.test.ts` (ارقام، عدد به حروف، مبلغ، اعتبارسنجی
  کد ملی/موبایل) و `features/personnel/salary.test.ts` (فرمول جمع کل حقوق).

## ۸. کیفیت کد

`npm run typecheck` · `npm run lint` · `npm run test` · `npm run build` — همه باید سبز باشند.
