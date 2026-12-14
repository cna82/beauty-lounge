# بیوتی لانژ — سند پایه و شناخت پروژه (Beauty Lounge — Project Base Document)

> این سند «بیس» پروژه است. تمام تصمیمات تأییدشده، معماری هدف، قواعد کسب‌وکار، و موارد باز در اینجا ثبت می‌شود.
> هر تغییری در تصمیمات باید این سند به‌روز شود. بخش‌های علامت‌خورده با `[TBD]` منتظر تصمیم مالک پروژه هستند.

آخرین به‌روزرسانی: مرحلهٔ تثبیت قواعد کسب‌وکار (Phase 1).

---

## 0. وضعیت فعلی مخزن (Discovery)

مسیر ریشه: `S:\Front-end\Sites\beautylounge\`

```
beautylounge\
├─ front-end\   ← اسکلت پیش‌فرض create-next-app (فعال)
├─ back-end\    ← کاملاً خالی (Greenfield)
└─ docs\        ← مستندات پروژه
```

- **یک ریپوی واحد در root** (`git init` شده)؛ فرانت و بک کنار هم.
- `back-end\` هیچ فایلی ندارد → از صفر ساخته می‌شود (Laravel).
- `front-end\` فقط اسکلت Next.js است. نسخه‌های نصب‌شده:
  - `next@16.5.1`، `react@19.3.1`، `react-dom@19.3.1`
  - `tailwindcss@4.3.3` + `@tailwindcss/turbopack`
  - `eslint@10`، `eslint-config-next@16.5.1`، `typescript@^5`
- کتابخانه‌های هدف (shadcn/ui، TanStack Query، Zustand، Axios، RHF، Zod، Recharts، Prettier، Husky، lint-staged) **هنوز نصب نیستند**.
- `next.config.ts` شامل: `cacheComponents: true`، `partialPrefetching: true`، `experimental.agentFeedback`، و Turbopack با لودر Tailwind v4.
- `layout.tsx` روی `lang="en"` و فونت Geist است → برای فارسی/RTL بازنویسی می‌شود.
- `AGENTS.md` هشدار می‌دهد **این Next.js نسخهٔ ۱۶ است و breaking change دارد** → پیش از نوشتن کد، مستندات داخل `node_modules/next/dist/docs/` خوانده شود.

### محیط لوکال توسعه (نصب‌شده)

| ابزار | نسخه |
|---|---|
| Node.js | v24.12.0 |
| npm | 11.6.2 (فقط `npm.cmd`) |
| Git | 2.52.0 |
| PHP | 8.4.28 (ZTS) + افزونه‌های openssl/curl/pgsql/pdo_pgsql/mbstring/intl/gd/zip/sodium/exif/opcache/bcmath |
| Composer | 2.11.4 (wrapper: `C:\Users\Sina\bin\composer.cmd`) |
| PostgreSQL | 17.12 (سرویس `postgresql-x64-17`، دیتابیس `beautylounge`، کاربر `postgres`) |
| Laravel Framework | 13.46.0 |
| Next.js / React | 16.5.1 / 19.3.1 |
| Docker | لوکال نداریم (فقط سرور) |

نکات محیطی مهم:

- اجرای `npm` در PowerShell توسط Execution Policy بلاک است → از `npm.cmd` استفاده می‌شود.
- `npx` روی درایو `S:` خطای `ECOMPROMISED` می‌دهد → به‌جای آن از باینری محلی (`node node_modules/<pkg>/...`) استفاده می‌شود.
- نصب پکیج‌های Composer گاهی به‌صورت موقت «Permission denied» می‌دهد؛ یک‌بار دیگر تلاش کافی است.

### دستورهای توسعهٔ لوکال

بک‌اند (پوشهٔ `back-end`):
- `php artisan serve --port=8000`
- `php artisan migrate`
- `php artisan test`
- `vendor/bin/pint` و `vendor/bin/phpstan analyse`

فرانت‌اند (پوشهٔ `front-end`):
- `npm.cmd run dev` (روی `localhost:3000`)
- `npm.cmd run build` · `npm.cmd run lint` · `npm.cmd run typecheck`
- dev: مسیرهای `/api/*` و `/sanctum/*` به `http://127.0.0.1:8000` پروکسی می‌شوند (same-origin).

---

## 1. خلاصهٔ محصول (CONFIRMED)

«بیوتی لانژ» یک **سیستم مدیریت کلینیک/سالن زیبایی تک‌مرکزی** است.

- SaaS نیست. Multi-tenancy ندارد. چند کلینیک مستقل ندارد.
- یک بک‌اند Laravel، یک فرانت‌اند Next.js، یک دیتابیس PostgreSQL، یک API مشترک.
- یک وب‌سایت عمومی + سه پنل، همه از **یک بک‌اند** تغذیه می‌کنند.
- **بک‌اند مرجع نهایی (source of truth)** منطق کسب‌وکار، احراز هویت، مجوزدهی و اعتبارسنجی است.

---

## 2. کاربران، نقش‌ها و مرزهای دسترسی (CONFIRMED)

سه نقش و فقط سه نقش:

| نقش | پنل | دسترسی |
|---|---|---|
| مدیر (Management) | `/admin` | مدیریت کامل عملیات |
| کارشناس (Expert) | `/staff` | فقط وظایف و داده‌های تخصیصی خودش |
| مشتری (Customer) | `/customer` | فقط داده‌های خودش |

قواعد سخت:

- ثبت‌نام عمومی **فقط** مشتری می‌سازد؛ هرگز مدیر یا کارشناس نمی‌سازد.
- ساخت مدیر و کارشناس فقط توسط کاربران مجاز مدیریت.
- انتساب نقش فقط در بک‌اند.
- مخفی‌کردن دکمه/مسیر در فرانت‌اند **امنیت نیست**؛ هر endpoint محافظت‌شده مجوز را در بک‌اند اعمال می‌کند.
- مشتری هرگز به رکورد مشتری دیگر دسترسی ندارد؛ به id ارسالی از کاربر اعتماد نمی‌شود (ضد IDOR).

---

## 3. چهار ناحیهٔ کاربری

1. **وب‌سایت عمومی (`/`)**: معرفی، خدمات، کارشناس‌ها، گالری (شامل before/after)، اطلاعات تماس، فرم تماس، ثبت‌نام/ورود مشتری.
2. **پنل مدیریت (`/admin`)**: داشبورد، کاربران، نقش‌ها و مجوزها، کارشناس‌ها، مشتری‌ها، سرویس‌ها و دسته‌ها، نوبت‌ها و برنامه‌ریزی، ساعات کاری/تعطیلات، فاکتور/پرداخت/تخفیف، گزارش‌ها، اعلان‌ها، مدیریت محتوای سایت و گالری، تنظیمات، لاگ ممیزی.
3. **پنل کارشناس (`/staff`)**: داشبورد شخصی، پروفایل، نوبت‌های تخصیص‌یافته، تقویم، تغییر وضعیت نوبت، اطلاعات مشتری در حد مجاز، برنامهٔ کاری، اعلان‌ها، گزارش‌های مربوط.
4. **پنل مشتری (`/customer`)**: داشبورد، پروفایل، رزرو نوبت، تاریخچه و نوبت‌های آینده، لغو/جابه‌جایی طبق قواعد، سرویس‌ها، اطلاعات کارشناس، فاکتور و تاریخچهٔ پرداخت، اعلان‌ها، پیوست‌ها.

---

## 4. لاین‌های خدمات (CONFIRMED)

سه لاین اصلی خدمات:

1. **لاین لیزر**
2. **لاین دکتر**
3. **لاین لاغری**

هر سرویس زیر یکی از این سه لاین (دستهٔ اصلی) قرار می‌گیرد. **سرویس‌ها، مدت‌ها و قیمت‌ها کاملاً داینامیک** هستند و **CRUD کامل** در پنل مدیریت برایشان نوشته می‌شود (بدون هارد‌کد).

---

## 5. قواعد کسب‌وکار تأییدشده (CONFIRMED)

- **مدل رزرو A**: هر کارشناس در هر لحظه فقط یک مشتری دارد؛ نوبت‌های یک کارشناس **نباید هم‌پوشانی** داشته باشند.
- **ساعات کاری ثابت هفتگی** برای هر کارشناس (شروع/پایان، استراحت، روزهای تعطیل).
- **مشتری خودش سرویس موردنیاز را انتخاب می‌کند.**
- **مشتری خودش کارشناس را انتخاب می‌کند.**
- **بیعانه (پیش‌پرداخت) لازم است** و از طریق درگاه **به پرداخت ملت** پرداخت می‌شود.
- **لغو نوبت تا ۱ ساعت قبل** امکان‌پذیر است. هنگام لغو، **مودال هشدار** باز می‌شود که «در صورت لغو، بیعانه بازگردانده نمی‌شود».
- **سیاست بازگشت وجه وجود ندارد**: پس از لغو، بیعانه برگشت‌پذیر نیست.
- **گالری before/after لازم است؛ بلاگ فعلاً لازم نیست.**
- **پروندهٔ پزشکی نداریم.**
- **Realtime لازم است** (به‌روزرسانی لحظه‌ای).

---

## 6. معماری کلی سیستم

```
                        اینترنت
                           │
                  [ دامنه beautylounge.ir ]
                           │
                 ┌─────────┴──────────┐
                 │   OpenLiteSpeed    │  (TLS + Reverse Proxy + WebSocket Proxy)
                 └───┬───────────┬────┘
        /api/*       │           │        بقیهٔ مسیرها (Next)
                     │           └──────────────► [Next.js (Node) container]
                     ▼
             [ Laravel (lsphp / LSAPI) ]
                     │
        ┌────────────┼───────────────┐
        ▼            ▼               ▼
   PostgreSQL     Redis        Reverb (WebSocket)
                                 │
                        (پروکسی از OpenLiteSpeed)

  در حالت dev لوکال: بدون Docker — اجرای مستقیم PHP و Node روی سیستم.
```

- **یک دامنه (`beautylounge.ir`)، مسیر `/api/*` برای بک‌اند.** یعنی همان‌origin → بدون CORS و بدون دردسر SameSite؛ در پشت صحنه دو سرویس جدا هستند.
- **Docker فقط روی سرور.** از ابتدا کانفیگ‌ها در ریپو ساخته می‌شوند، اما روی سیستم لوکال Docker اجرا نمی‌شود.

### تصمیم سرور (CONFIRMED)

- Edge: **OpenLiteSpeed**
- اجرای Laravel: **lsphp (LSAPI)** — نه Octane/RoadRunner (پایدارترین گزینه کنار OLS؛ بعداً در صورت نیاز اضافه می‌شود).
- Cache/Queue/Rate-limit/Lock: **Redis**
- Database: **PostgreSQL**
- Realtime: **Laravel Reverb** پشت پروکسی WebSocket در OpenLiteSpeed.
- Queue worker و Scheduler به‌صورت سرویس‌های جدا.

---

## 7. معماری فرانت‌اند

استک: Next.js 16 + TypeScript + React 19 + Tailwind v4 + shadcn/ui + TanStack Query + Zustand + Axios + React Hook Form + Zod + Recharts + کتابخانهٔ تاریخ جلالی.

### هویت بصری (CONFIRMED)

- رنگ اصلی برند: **سبز `#445252`**.
- رنگ مکمل: **طلایی/شامپاینی `#b58a5e`** (برای تاکید و حس پرمیوم).
- سایدبار پنل‌ها: سبز تیره؛ متن روی آن روشن.
- لوگو: بعداً از طرف مالک پروژه در فرمت‌های مختلف ارائه و اضافه می‌شود.
- فونت فارسی: **وزیرمتن**.

### ساختار پوشه‌ها (هدف)

```
src/
├─ app/
│  ├─ (public)/...            ← وب‌سایت عمومی
│  ├─ (admin)/admin/...       ← پنل مدیریت
│  ├─ (staff)/staff/...       ← پنل کارشناس
│  └─ (customer)/customer/... ← پنل مشتری
├─ components/ui/             ← shadcn/ui + design system
├─ features/<feature>/        ← api/ hooks/ schemas/ types/ components/ stores/
├─ lib/                       ← api-client (axios), utils, query-client, format
├─ hooks/  types/  stores/  config/
```

اصول:

- منطق بیزینسی داخل صفحه‌ها نمی‌رود؛ در `features/` تفکیک می‌شود.
- TypeScript سخت‌گیرانه، بدون `any` بی‌مورد.
- دادهٔ سرور → **TanStack Query**؛ فقط حالت سراسری سمت کلاینت → **Zustand**.
- HTTP → یک **Axios instance مرکزی** با interceptors، نرمال‌سازی خطا و timeout.
- فرم‌ها → **RHF + Zod** (اعتبارسنجی فرانت فقط UX؛ بک‌اند مرجع).
- نمودارها (**Recharts**) فقط با دادهٔ واقعی بک‌اند؛ هرگز آمار جعلی.

---

## 8. معماری بک‌اند (مدولار و تفکیک‌شده)

**Modular Monolith** — هر دامنه یک ماژول مستقل؛ ارتباط بین ماژول‌ها فقط از طریق لایهٔ سرویس.

```
app/Modules/
├─ Identity/        (کاربران، نقش‌ها، مجوزها، ورود OTP، نشست‌ها)
├─ Scheduling/      (ساعات کاری هفتگی، استراحت، تعطیلات)
├─ Appointment/     (موتور رزرو، وضعیت‌ها، لغو/جابه‌جایی)
├─ Service/         (لاین‌ها، سرویس‌ها، مدت‌ها، قیمت‌ها، تخصیص کارشناس)
├─ Customer/        (پروفایل مشتری، تاریخچه)
├─ Finance/         (فاکتور، بیعانه، پرداخت ملت، تخفیف)
├─ Notification/    (SMS، ایمیل، درون‌برنامه‌ای)
├─ Content/         (گالری، before/after، اعلان‌های عمومی)
└─ System/          (تنظیمات، لاگ ممیزی، فایل، سلامت)
```

لایه‌ها در هر ماژول: `Controllers → FormRequests → Services/Actions → Models` + `Policies` + `API Resources` + `Events/Listeners` + `Jobs` + `Notifications`.
منطق کسب‌وکار در کنترلر نمی‌ماند؛ از انتزاع بی‌مورد پرهیز می‌شود.

---

## 9. مدل داده و طراحی دیتابیس

هستهٔ مدل (جزئیات در فاز پیاده‌سازی نهایی می‌شود):

- **هویت**: `users`، `roles`، `permissions`، `model_has_roles` (Spatie) + `otp_codes`
- **مشتری**: `customers` (پروفایل)
- **کارشناس**: `experts` (پروفایل، لاین‌ها/سرویس‌های مجاز)
- **سرویس**: `service_lines` (لیزر/دکتر/لاغری)، `services` (عنوان، مدت، قیمت، لاین)، `expert_service` (pivot)
- **برنامه‌ریزی**: `working_hours`، `breaks`، `holidays`، `time_off`
- **نوبت**: `appointments` (شروع/پایان، وضعیت، مشتری، کارشناس، سرویس)
- **مالی**: `invoices`، `invoice_items`، `deposits`/`payments`، `discounts`
- **محتوا**: `gallery_items`/`media`، `announcements`، `contact_messages`
- **سیستمی**: `settings`، `audit_logs`، `notifications`

اصول:

- **پول هرگز float نیست** → `bigint` (تومان) یا `numeric(14,0)`.
- FK + index + unique constraint، تراکنش، soft-delete فقط با توجیه، JSONB فقط برای دادهٔ واقعاً انعطاف‌پذیر.
- **جلوگیری از double-booking در سطح دیتابیس/تراکنش** (نه فقط چک فرانت).

---

## 10. موتور رزرو نوبت (بحرانی)

مدل A + ساعات کاری هفتگی:

- مدت سرویس روی تقویم کارشناس بازهٔ `[start, start+duration)` را اشغال می‌کند.
- نوبت جدید فقط اگر با هیچ نوبت فعال دیگری **هم‌پوشانی** نداشته باشد و داخل ساعات کاری باشد.
- استراحت/تعطیلی رعایت می‌شود.
- جلوگیری از رزرو همزمان چند کاربر برای یک اسلات: **تراکنش + قفل ردیف** (و در صورت امکان `EXCLUDE` constraint در Postgres روی بازهٔ زمانی) + idempotency.
- وضعیت‌ها: `pending`، `confirmed`، `cancelled`، `completed`، `no_show` و قواعد انتقال.
- **لغو**: فقط تا ۱ ساعت قبل؛ همراه مودال هشدار «بیعانه بازگردانده نمی‌شود».
- **بیعانه**: پرداخت از طریق ملت پیش از تأیید نوبت.

---

## 11. احراز هویت و مجوزدهی (CONFIRMED)

- **همهٔ نقش‌ها (مشتری، کارشناس، مدیر) با موبایل + OTP وارد می‌شوند.**
- **اعتبار کد OTP: ۲ دقیقه.**
- **نرخ محدودیت (پیشنهاد پیش‌فرض، قابل تغییر)**:
  - حداکثر ۱ درخواست OTP در هر ۶۰ ثانیه برای هر شماره
  - حداکثر ۵ درخواست در هر ساعت برای هر شماره/IP
  - حداکثر ۵ تلاش تأیید؛ سپس کد باطل می‌شود
  - مسدودسازی موقت پس از تلاش‌های بیش‌ازحد
- **نشست پایدار حدود ۳۰ روز**: تا وقتی کوکی معتبر است، حتی پس از بستن مرورگر/گوگل، کاربر لاگین می‌ماند و OTP دوباره لازم نیست.
  - پیاده‌سازی پیشنهادی: Sanctum با کوکی **HttpOnly + Secure + SameSite=Lax** و `SESSION_LIFETIME ≈ 43200 دقیقه (۳۰ روز)` با تمدید غلتان. مدیریت دستگاه/نشست و امکان ابطال.
  - نگه داشتن توکن در localStorage **ممنوع**.
- RBAC + permission-based با **Spatie Laravel Permission** + **Policies/Gates**.
- لاگ اقدامات حساس.

---

## 12. معماری API

- REST با پیشوند `/api/v1`.
- Form Request برای اعتبارسنجی، API Resource برای خروجی، ساختار پاسخ/خطای یکسان.
- صفحه‌بندی/فیلتر/مرتب‌سازی/جستجو استاندارد.
- rate limiting.
- مستندسازی OpenAPI با **Scramble**.
- قرارداد API بین فرانت و بک مستند و پایدار.

---

## 13. Realtime (CONFIRMED)

- **Laravel Reverb** برای رویدادهای لحظه‌ای (تغییر نوبت، اعلان‌ها).
- فقط روی **کانال‌های خصوصی مجاز** (private/presence).
- پروکسی WebSocket توسط OpenLiteSpeed.
- الگوی retry/timeout/failure/idempotency تعریف می‌شود.

---

## 14. امنیت (الزامات)

محافظت در برابر: SQLi، XSS، CSRF، IDOR، Broken Access Control، Privilege Escalation، Brute Force، Mass Assignment، Unsafe Upload، Path Traversal، SSRF، Sensitive Data Exposure، CORS ناامن، کوکی ناامن، آسیب‌پذیری وابستگی‌ها.

- رمز هرگز plaintext؛ توکن در localStorage ممنوع.
- فایل حساس هرگز از URL عمومی افشا نشود؛ اعتبارسنجی نوع/حجم/محتوا، پاک‌سازی EXIF، نام‌گذاری ایمن.
- **webhook/verify پرداخت ملت** در برابر جعل و تکرار محافظت شود.
- اسرار در source control نباشد. least-privilege. لاگ اقدامات حساس. عدم افشای داده در خطاها/لاگ‌ها.

---

## 15. ذخیره‌سازی فایل و مدیا

- دسته‌ها: تصاویر before/after، تصاویر سرویس، گالری، پیوست‌ها.
- فایل محرمانه → storage خصوصی + مجوز قبل از دسترسی + دانلود امن.
- اعتبارسنجی MIME/حجم، نام‌گذاری ایمن، پردازش تصویر، حذف EXIF، ساخت thumbnail.
- ارزیابی **Laravel Filesystem** و در صورت نیاز **Spatie Media Library**.

---

## 16. فارسی، RTL و تقویم جلالی

- UI کاملاً فارسی و راست‌به‌چپ.
- فونت فارسی (پیشنهاد: وزیرمتن)، تایپوگرافی مناسب.
- قالب‌بندی اعداد فارسی، اعتبارسنجی موبایل ایرانی.
- **تقویم جلالی فقط برای نمایش**؛ ذخیرهٔ تاریخ‌ها **UTC/ISO** در دیتابیس.
- مدیریت timezone سازگار (`Asia/Tehran` نمایش، UTC ذخیره).
- قالب‌بندی یکدست مبالغ (تومان).

---

## 17. DevOps و استقرار

- محیط: **Ubuntu Server LTS VPS**.
- **Docker فقط روی سرور**؛ کانفیگ از ابتدا در ریپو، اجرای لوکال بدون Docker.
- سرویس‌های Compose: OpenLiteSpeed+lsphp (app)، queue worker، scheduler، reverb، postgres، redis، backup، Next.js (Node).
- الزامات: internal networking، healthcheck، volume پایدار، secrets امن، resource limit، log management، backup/recovery، deploy/rollback، جداسازی محیط‌ها.
- PostgreSQL/Redis بدون دلیل امن به بیرون expose نمی‌شوند.
- **TLS** روی OpenLiteSpeed؛ `/api/*` → Laravel، WebSocket → Reverb، بقیه → Next.

---

## 18. تست و QA

- فرانت: ESLint، Prettier، TypeScript check، تست کامپوننت/یکپارچگی/E2E.
- بک: **Pest**، Feature/Unit/API، تست مجوزها، تست دیتابیس، **تست همزمانی رزرو**.
- سناریوهای بحرانی: دسترسی غیرمجاز، جداسازی دادهٔ مشتری، محدودیت کارشناس، مجوز مدیر، جلوگیری از نوبت تکراری، لغو/جابه‌جایی نوبت، تأیید پرداخت ملت، امنیت آپلود، شکست اعتبارسنجی.

---

## 19. ابزارهای کیفیت کد

### فرانت‌اند
- **ESLint** (موجود؛ تنظیم برای Next 16/React 19)
- **Prettier** (کانفیگ مشترک، بدون تضاد با ESLint)
- **Husky** + **lint-staged** (pre-commit فقط روی فایل‌های stage)

### بک‌اند
- **Laravel Pint**، **PHPStan / Larastan**، **Pest**

اصل: «فرمت موفق ثابت‌کنندهٔ درستی کد نیست.»

---

## 20. اسناد پروژه (Maintained)

- PRD، معماری سیستم، طراحی دیتابیس + ERD، مستندات API، طراحی Auth/Authz، مشخصات ماژول‌ها، مستندات استقرار، ENV، استراتژی تست، backup/recovery، راهنمای توسعه.
- همه باید با پیاده‌سازی واقعی بخوانند.
- این سند (`docs/beautylounge-project-base.md`) مرجع پایه است.

---

## 21. ریسک‌ها و سازگاری (Audit در فاز ۳)

1. **نسخه‌های فرانت بالا هستند**: Next 16.5.1 / React 19.3 / Tailwind 4.3 / ESLint 10. سازگاری shadcn/ui، TanStack Query، Zustand، RHF/Zod، Recharts باید تأیید شود. مستندات Next 16 قبل از کد خوانده شود.
2. **نسخهٔ Laravel/PHP** باید با lsphp و PostgreSQL سازگار باشد.
3. **RTL + Jalali + RTL در Recharts** نیاز به تنظیمات ویژه دارد.
4. **پروکسی WebSocket Reverb در OpenLiteSpeed** باید درست پیکربندی شود.
5. **پرداخت ملت**: امنیت verify تراکنش و وبهوک.
6. **مدیریت ریسک نشست ۳۰ روزه**.

---

## 22. تصمیمات باقی‌مانده `[TBD]`

1. **سرویس‌دهندهٔ SMS** (برای OTP) — کاربر گفت فعلاً برای OTP، بعداً برای موارد دیگر هم اطلاع می‌دهد.
2. جزئیات دقیق سرویس‌ها/مدت‌ها/قیمت‌ها → از طریق CRUD داینامیک در پنل مدیریت وارد می‌شوند (نیازی به تصمیم فنی نیست).
3. روش سرو کردن Next در سرور (پیشنهاد پیش‌فرض: Node container با `next start`).

---

## 23. نقشهٔ راه فازبندی‌شده

- **Phase 0 — Discovery** ✅
- **Phase 1 — Product Specification** ✅ (قواعد کسب‌وکار تثبیت شد)
- **Phase 2 — Architecture** ✅ (این سند)
- **Phase 3 — Technical Compatibility Audit**: تأیید نسخه‌ها.
- **Phase 4 — Setup** ✅: ریپو واحد، اسکلت فرانت، اسکلت بک، ابزار کیفیت، محیط لوکال (PHP/Composer/PostgreSQL). باقی‌مانده: کانفیگ Docker سرور.
- **Phase 5 — Core** 🟡 (در جریان): OTP + نقش/مجوز + نشست ۳۰ روزه ✅، RTL و طراحی پایه ✅، اسکلت پنل مدیریت ✅. باقی‌مانده: پنل کارشناس/مشتری، ساعات کاری.
- **Phase 6 — Business Modules**: لاین/سرویس (CRUD داینامیک)، برنامه‌ریزی، موتور رزرو، مالی (بیعانه/ملت)، اعلان، محتوا/گالری.
- **Phase 7 — Integration**: اتصال کامل + Realtime.
- **Phase 8 — Testing & Security**.
- **Phase 9 — Deployment**.

### ترتیب شروع (CONFIRMED)

1. **اسکلت پروژه** (ریپو واحد + فرانت + بک + ابزار کیفیت)
2. **پنل مدیریت**

سپس بخش‌به‌بخش بقیهٔ ماژول‌ها.

---

## 24. الحاقیهٔ پنل مدیریت (Personnel / Notification / Reports)

- ماژول جدید **Personnel** (`app/Modules/Personnel`): جدول‌های `personnel`، `personnel_phones`،
  `guarantors`، `guarantor_phones`. نوع پرسنل با enum (`secretary|operator|doctor|facial|slimming`).
  حقوق و مزایا به تومان (عدد صحیح)؛ **جمع کل همیشه سمت سرور بازمحاسبه می‌شود**
  (`SalaryCalculator`). حذف به‌صورت soft delete.
- ماژول جدید **Notification** (`app/Modules/Notification`): جدول `notifications` (کانال database) با
  ستون یکتای `dedupe_key`. دستور زمان‌بندی‌شدهٔ `notifications:contract-expiry` روزانه اجرا می‌شود و
  برای هر قرارداد، `config('beautylounge.contract_expiry_notice_days')` (پیش‌فرض ۲۰) روز پیش از پایان،
  اعلان می‌سازد؛ با تغییر تاریخ پایان، چرخه از نو شروع می‌شود.
- ماژول **System** (فایل): جدول `secure_files`؛ آپلود روی دیسک خصوصی، حذف EXIF با بازکدگذاری GD،
  بررسی MIME واقعی و حداکثر ۵ مگابایت. سرو کردن فقط با **لینک امضاشدهٔ موقت**
  (`files.preview` / `files.download`).
- **گزارش‌ها**: افزودن `admin/reports/customers` (صفحه‌بندی‌شده + خروجی CSV/XLSX) و فیلتر لاین/خدمت و
  «مشتریان جدید» در `admin/reports/experts`.
- نرخ محدودیت نام‌دار (`login`/`uploads`/`api`) در `config/beautylounge.php` و `AppServiceProvider`.
- تست‌های جدید PHPUnit: `PersonnelTest`، `SecureFileTest`، `ContractExpiryNotificationTest`،
  `NotificationApiTest`، `ReportCustomersTest`، `LoginRateLimitTest`، و `Unit/SalaryCalculatorTest`.
