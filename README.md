# beauty-lounge

سایت عمومی و پنل مدیریت کلینیک پوست، مو و زیبایی «بیوتی لانژ» — هر دو بخش فرانت‌اند و بک‌اند در همین یک مخزن (monorepo) نگهداری می‌شوند.

## ساختار مخزن

```
beautylounge/
├─ front-end/   Next.js 16.5.1 (App Router) + React 19 + Tailwind v4 — سایت عمومی و پنل
├─ back-end/    Laravel 13 + Sanctum + Spatie Permission — API، احراز هویت، مدیریت
├─ docs/        مستندات پروژه و سیستم طراحی
└─ .husky/      هوک‌های Git (lint/format روی فایل‌های استیج‌شده)
```

## پیش‌نیازها

| ابزار | نسخه |
| --- | --- |
| Node.js | 24+ |
| PHP | 8.4 (افزونه‌های `pgsql`، `pdo_pgsql`، `intl`، `mbstring`، `gd`، `zip`) |
| Composer | 2.x |
| PostgreSQL | 17 (دیتابیس `beautylounge`) |

## راه‌اندازی بک‌اند (`back-end`)

```bash
cd back-end
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

- API روی `http://127.0.0.1:8000` بالا می‌آید (پیشوند نسخه: `/api/v1`).
- مستندات API: `/docs/api` (Scramble).

## راه‌اندازی فرانت‌اند (`front-end`)

```bash
cd front-end
npm install
npm run dev
```

- سایت روی `http://localhost:3000` بالا می‌آید.
- در حالت توسعه، درخواست‌های `/api/*` و `/sanctum/*` با rewrite به `http://127.0.0.1:8000` پروکسی می‌شوند (`next.config.ts`). برای تغییر مقصد، `API_PROXY_TARGET` را در `.env.local` تنظیم کنید (نمونه در `.env.example`).

## اسکریپت‌های پرکاربرد

فرانت‌اند:

```bash
npm run dev        # dev server
npm run build      # build تولیدی
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run test       # vitest
```

بک‌اند:

```bash
php artisan test            # تست‌ها
vendor/bin/pint --dirty     # فرمت کد
vendor/bin/phpstan analyse  # آنالیز استاتیک
```

## نکات محیط ویندوز

- اگر اجرای `npm` در PowerShell با خطای Execution Policy متوقف شد، از `npm.cmd` استفاده کنید.
- روی درایوهای شبکه‌ای (`S:`) گاهی `npx` خطا می‌دهد؛ باینری‌های محلی را مستقیم با `node node_modules/<pkg>/...` اجرا کنید.
- فایل‌های `.env`، `node_modules`، `vendor` و خروجی‌های build در `.gitignore` هستند و وارد مخزن نمی‌شوند.

## وضعیت پروژه

- [`SITE_PROGRESS.md`](SITE_PROGRESS.md) — پیشرفت سایت عمومی و API عمومی
- [`REDESIGN_PROGRESS.md`](REDESIGN_PROGRESS.md) — بازطراحی پنل
- [`docs/beautylounge-project-base.md`](docs/beautylounge-project-base.md) — سند پایه و قواعد کسب‌وکار