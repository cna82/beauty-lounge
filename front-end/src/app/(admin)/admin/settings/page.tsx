import { Settings } from "lucide-react";
import { ComingSoon } from "@/components/states/coming-soon";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "تنظیمات" };

export default function AdminSettingsPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "تنظیمات" }]}
        title="تنظیمات"
        description="پیکربندی کلی کلینیک، اعلان‌ها و پوسته"
      />
      <ComingSoon
        icon={Settings}
        title="تنظیمات سیستم"
        description="تنظیمات کلی، قواعد نوبت‌دهی، پیامک و پیکربندی‌های عملیاتی در این بخش ساخته می‌شود."
        features={[
          "اطلاعات کلینیک و لاین‌ها",
          "قواعد نوبت‌دهی و بیعانه",
          "قالب پیامک و اعلان‌ها",
          "پوسته و ظاهر پنل",
        ]}
      />
    </div>
  );
}
