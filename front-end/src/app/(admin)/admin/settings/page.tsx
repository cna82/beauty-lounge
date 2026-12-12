import { Settings } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export const metadata = { title: "تنظیمات" };

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">تنظیمات</h1>
      <EmptyState
        icon={Settings}
        title="تنظیمات سیستم"
        description="تنظیمات کلی، ساعات کاری و پیکربندی‌ها در این بخش ساخته می‌شود."
      />
    </div>
  );
}
