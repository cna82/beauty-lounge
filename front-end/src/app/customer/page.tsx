import { RoleGuard } from "@/features/auth/components/role-guard";
import { EmptyState } from "@/components/empty-state";
import { User } from "lucide-react";

export const metadata = { title: "پنل مشتری" };

export default function CustomerPage() {
  return (
    <RoleGuard role="customer">
      <main className="mx-auto w-full max-w-3xl p-6">
        <h1 className="mb-6 text-xl font-bold">پنل مشتری</h1>
        <EmptyState
          icon={User}
          title="پنل مشتری"
          description="رزرو نوبت، تاریخچه و پروفایل این پنل در گام‌های بعدی ساخته می‌شود."
        />
      </main>
    </RoleGuard>
  );
}
