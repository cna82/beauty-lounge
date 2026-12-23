"use client";

import { useState } from "react";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  CircleUserRound,
  HeartPulse,
  Inbox,
  SearchX,
  Sparkles,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { SearchInput } from "@/components/list/search-input";
import { MoneyInput } from "@/components/ui/money-input";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { PageSkeleton, TableRowsSkeleton } from "@/components/states/loading-skeletons";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { FormSection, FormField } from "@/components/form/form-layout";
import { formatTomanValue } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * Living design-system page. Only rendered in development — in production it
 * falls through to the not-found boundary so the route never ships.
 */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 py-8 sm:px-6">
      <PageHeader
        breadcrumbs={[{ label: "سیستم طراحی" }]}
        title="سیستم طراحی"
        description="اجزای مشترک، توکن‌ها و حالات هر کامپوننت — فقط در محیط توسعه."
      />

      <div className="mt-8 space-y-10">
        <TypographySection />
        <ColorSection />
        <ButtonSection />
        <BadgeSection />
        <InputSection />
        <StatSection />
        <FeedbackSection />
        <DialogSection />
        <SkeletonSection />
        <FormSectionDemo />
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-heading">{title}</h2>
        <p className="mt-1 text-caption text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardContent className="gap-4">{children}</CardContent>
      </Card>
    </section>
  );
}

function TypographySection() {
  const samples = [
    { className: "text-display", label: "display — 2.5rem" },
    { className: "text-title", label: "title — 1.5rem" },
    { className: "text-heading", label: "heading — 1.125rem" },
    { className: "text-subheading", label: "subheading — 0.9375rem" },
    { className: "text-body", label: "body — 0.9375rem" },
    { className: "text-caption", label: "caption — 0.8125rem" },
    { className: "text-overline", label: "overline — 0.6875rem" },
  ] as const;

  return (
    <Section title="تایپوگرافی" description="مقیاس محدود، بدون letter-spacing روی فارسی.">
      <div className="space-y-3">
        {samples.map((sample) => (
          <div key={sample.label} className="flex flex-col gap-0.5">
            <span className="text-overline text-muted-foreground">{sample.label}</span>
            <p className={cn(sample.className, "text-foreground")}>کلینیک زیبایی بیوتی لانژ</p>
          </div>
        ))}
        <p className="text-body text-muted-foreground">
          متن کمکی: راهنمای متن کوتاه و طبیعی برای کاربر. تاریخ همیشه شمسی و مبالغ سه‌رقم‌سه‌رقم
          نمایش داده می‌شوند: {formatTomanValue("1250000")}.
        </p>
      </div>
    </Section>
  );
}

const colorSwatches: Array<{ name: string; value: string }> = [
  { name: "primary", value: "var(--primary)" },
  { name: "gold", value: "var(--gold)" },
  { name: "success", value: "var(--success)" },
  { name: "warning", value: "var(--warning)" },
  { name: "info", value: "var(--info)" },
  { name: "destructive", value: "var(--destructive)" },
  { name: "rose", value: "var(--rose)" },
  { name: "surface-1", value: "var(--surface-1)" },
  { name: "surface-2", value: "var(--surface-2)" },
  { name: "surface-3", value: "var(--surface-3)" },
  { name: "border", value: "var(--border)" },
  { name: "ring", value: "var(--ring)" },
];

function ColorSection() {
  return (
    <Section
      title="رنگ"
      description="همه از توکن‌های موجود؛ فقط پله‌های روشن/تیره از همان خانواده‌ها."
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {colorSwatches.map((swatch) => (
          <div key={swatch.name} className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="size-8 shrink-0 rounded-md ring-1 ring-foreground/10"
              style={{ backgroundColor: swatch.value }}
            />
            <span className="text-caption">{swatch.name}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function ButtonSection() {
  return (
    <Section title="دکمه‌ها" description="انواع، اندازه‌ها و حالت loading.">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button>پیش‌فرض</Button>
        <Button variant="brand">ثبت درخواست</Button>
        <Button variant="outline">بررسی</Button>
        <Button variant="secondary">ثانویه</Button>
        <Button variant="ghost">شبح</Button>
        <Button variant="subtle">ملایم</Button>
        <Button variant="destructive">حذف</Button>
        <Button variant="link">پیوند</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button size="sm">کوچک</Button>
        <Button size="default">پیش‌فرض</Button>
        <Button size="lg">بزرگ</Button>
        <Button loading>در حال ذخیره</Button>
        <Button disabled>غیرفعال</Button>
      </div>
    </Section>
  );
}

function BadgeSection() {
  return (
    <Section title="نشان‌ها" description="وضعیت‌ها از توکن‌های معنایی.">
      <div className="flex flex-wrap items-center gap-2.5">
        <Badge>پیش‌فرض</Badge>
        <Badge variant="secondary">ثانویه</Badge>
        <Badge variant="outline">طرح‌دار</Badge>
        <Badge variant="muted">خنثی</Badge>
        <Badge variant="gold">طلایی</Badge>
        <Badge variant="success">موفق</Badge>
        <Badge variant="warning">هشدار</Badge>
        <Badge variant="info">اطلاع‌رسانی</Badge>
        <Badge variant="destructive">خطا</Badge>
        <Badge variant="ghost">شبح</Badge>
      </div>
    </Section>
  );
}

function InputSection() {
  const [query, setQuery] = useState("");
  const [amount, setAmount] = useState("1200000");

  return (
    <Section title="ورودی‌ها" description="جستجو با debounce، پول با ارقام فارسی و لحظه‌ای.">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="نام و نام خانوادگی" required>
          <Input placeholder="مثلاً مریم رضایی" />
        </FormField>
        <FormField label="نام خانوادگی" error="این فیلد با خطا (حالت aria-invalid).">
          <Input aria-invalid placeholder="نمونه‌ی خطا" />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SearchInput value={query} onValueChange={setQuery} placeholder="جستجوی مشتری…" />
        <FormField label="مبلغ (تومان)">
          <MoneyInput value={amount} onValueChange={setAmount} />
        </FormField>
      </div>
    </Section>
  );
}

function StatSection() {
  return (
    <Section title="کارت آمار" description="حالت‌های رنگی و کارت برجسته (emphasis).">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="درآمد امروز"
          value={formatTomanValue("12500000")}
          icon={Wallet}
          delta={{ value: 12, label: "نسبت به دیروز" }}
          sparkline={[3, 5, 4, 7, 6, 9]}
        />
        <StatCard
          label="قرارداد رو به پایان"
          value="۳ مورد"
          icon={CalendarDays}
          tone="gold"
          hint="طی ۲۰ روز آینده"
        />
        <StatCard
          label="مشتریان جدید"
          value="۴۲ نفر"
          icon={CircleUserRound}
          tone="success"
          delta={{ value: -3 }}
        />
        <StatCard
          label="رزروهای امروز"
          value="۱۸"
          icon={HeartPulse}
          tone="info"
          emphasis
          hint="۳ رزرو بدون ویزیت"
        />
      </div>
    </Section>
  );
}

function FeedbackSection() {
  return (
    <Section
      title="حالت‌های خالی و خطا"
      description="خالی (بار اول) جدا از «نتیجه‌ای پیدا نشد»؛ خطا همراه دکمه‌ی تلاش دوباره."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <EmptyState
          icon={Inbox}
          title="هنوز مشتری‌ای ثبت نشده"
          description="اولین مشتری را اضافه کنید تا از اینجا مدیریت شود."
          action={<Button variant="brand">افزودن مشتری</Button>}
        />
        <ErrorState
          icon={SearchX}
          title="دریافت اطلاعات ممکن نشد"
          description="ارتباط با سرور برقرار نشد. اتصال خود را بررسی کنید."
          action={<Button variant="outline">تلاش دوباره</Button>}
        />
      </div>
    </Section>
  );
}

function DialogSection() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState<string | null>(null);

  return (
    <Section
      title="دیالوگ تأیید"
      description="حذف یا اقدام غیرقابل‌بازگشت؛ نام مورد در متن نشان داده می‌شود."
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="destructive" onClick={() => setOpen(true)}>
          حذف مشتری «مریم رضایی»
        </Button>
        {deleted ? <Badge variant="destructive">حذف شد: {deleted}</Badge> : null}
      </div>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="حذف مشتری «مریم رضایی»؟"
        description="این عمل غیرقابل‌بازگشت است و همه‌ی اطلاعات ویزیت‌های این مشتری حذف می‌شود."
        confirmLabel="حذف"
        onConfirm={() => {
          setDeleted("مریم رضایی");
          setOpen(false);
        }}
      />
    </Section>
  );
}

function SkeletonSection() {
  return (
    <Section title="بارگذاری (skeleton)" description="هیچ محتوایی هنگام بارگذاری جابه‌جا نمی‌شود.">
      <div className="grid gap-4 lg:grid-cols-2">
        <PageSkeleton withStats={false} />
        <div>
          <p className="mb-2 text-overline text-muted-foreground">ردیف‌های جدول</p>
          <table className="w-full">
            <tbody>
              <TableRowsSkeleton rows={4} columns={4} />
            </tbody>
          </table>
          <div className="mt-4 flex items-center gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      </div>
    </Section>
  );
}

function FormSectionDemo() {
  return (
    <Section
      title="سکشن فرم"
      description="بخش‌بندی منطقی، خطای کنار فیلد و دکمه‌ی ذخیره‌ی همیشه در دسترس."
    >
      <FormSection
        title="اطلاعات پرسنل"
        description="فیلدهای پایه برای ثبت یک عضو جدید تیم."
        icon={Sparkles}
      >
        <FormField label="نام و نام خانوادگی" required>
          <Input placeholder="مثلاً سارا محمدی" />
        </FormField>
        <FormField label="شماره موبایل" required error="شماره موبایل معتبر نیست.">
          <Input dir="ltr" className="text-start" placeholder="09123456789" aria-invalid />
        </FormField>
      </FormSection>
    </Section>
  );
}
