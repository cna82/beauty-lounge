import { CalendarDays, Clock, Stethoscope } from "lucide-react";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { SimplePanelShell } from "@/components/layout/panel-shell";
import { ComingSoon } from "@/components/states/coming-soon";

export const metadata = { title: "پنل کارشناس" };

export default function StaffPage() {
  return (
    <RoleGuard role="expert">
      <SimplePanelShell title="پنل کارشناس" subtitle="کارشناس">
        <ComingSoon
          icon={Stethoscope}
          title="پنل کارشناس"
          badge="در حال ساخت"
          description="نوبت‌های تخصیص‌یافته، برنامهٔ کاری و اطلاعات مجاز مشتریان در گام‌های بعدی اینجا فعال می‌شود."
          features={[
            "نوبت‌های امروز و هفتهٔ جاری",
            "تغییر وضعیت نوبت",
            "برنامهٔ کاری و استراحت‌ها",
            "اطلاعات مجاز مشتری",
          ]}
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
                <CalendarDays className="size-4" aria-hidden="true" />
                تقویم
              </span>
              <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
                <Clock className="size-4" aria-hidden="true" />
                ساعات کاری
              </span>
            </div>
          }
        />
      </SimplePanelShell>
    </RoleGuard>
  );
}
