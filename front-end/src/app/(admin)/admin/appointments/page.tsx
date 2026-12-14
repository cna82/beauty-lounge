import { CalendarDays } from "lucide-react";
import { ComingSoon } from "@/components/states/coming-soon";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "نوبت‌ها" };

export default function AdminAppointmentsPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "نوبت‌ها" }]}
        title="نوبت‌ها"
        description="برنامه‌ریزی، تقویم و مدیریت نوبت‌های مشتریان"
      />
      <ComingSoon
        icon={CalendarDays}
        title="مدیریت نوبت‌ها"
        description="تقویم نوبت‌دهی با جلوگیری از هم‌پوشانی، انتخاب کارشناس و ثبت بیعانه در این بخش ساخته می‌شود."
        features={[
          "تقویم روزانه و هفتگی کارشناسان",
          "جلوگیری از رزرو هم‌زمان",
          "وضعیت‌های نوبت و لغو تا یک ساعت قبل",
          "ثبت بیعانه و پیگیری پرداخت",
        ]}
      />
    </div>
  );
}
