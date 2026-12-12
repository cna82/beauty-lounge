import { RoleGuard } from "@/features/auth/components/role-guard";
import { EmptyState } from "@/components/empty-state";
import { Stethoscope } from "lucide-react";

export const metadata = { title: "پنل کارشناس" };

export default function StaffPage() {
  return (
    <RoleGuard role="expert">
      <main className="mx-auto w-full max-w-3xl p-6">
        <h1 className="mb-6 text-xl font-bold">پنل کارشناس</h1>
        <EmptyState
          icon={Stethoscope}
          title="پنل کارشناس"
          description="نوبت‌ها، برنامهٔ کاری و اطلاعات این پنل در گام‌های بعدی ساخته می‌شود."
        />
      </main>
    </RoleGuard>
  );
}
