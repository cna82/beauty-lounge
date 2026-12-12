import { Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export const metadata = { title: "کاربران" };

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">کاربران</h1>
      <EmptyState
        icon={Users}
        title="لیست کاربران"
        description="این بخش برای مدیریت کاربران ساخته می‌شود و هنوز داده‌ای ندارد."
      />
    </div>
  );
}
