import { CalendarCheck, ClipboardList, UserRound } from "lucide-react";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { SimplePanelShell } from "@/components/layout/panel-shell";
import { ComingSoon } from "@/components/states/coming-soon";

export const metadata = { title: "پنل مشتری" };

export default function CustomerPage() {
  return (
    <RoleGuard role="customer">
      <SimplePanelShell title="پنل مشتری" subtitle="مشتری">
        <ComingSoon
          icon={UserRound}
          title="پنل مشتری"
          badge="در حال ساخت"
          description="رزرو نوبت، تاریخچهٔ خدمات و پروفایل شخصی شما در گام‌های بعدی اینجا فعال می‌شود."
          features={[
            "رزرو نوبت با انتخاب سرویس و کارشناس",
            "تاریخچه و نوبت‌های آینده",
            "فاکتور و تاریخچهٔ پرداخت",
            "اعلان‌ها و یادآوری نوبت",
          ]}
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
                <CalendarCheck className="size-4" aria-hidden="true" />
                نوبت‌دهی
              </span>
              <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
                <ClipboardList className="size-4" aria-hidden="true" />
                تاریخچه
              </span>
            </div>
          }
        />
      </SimplePanelShell>
    </RoleGuard>
  );
}
