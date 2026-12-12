import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export const metadata = { title: "سرویس‌ها" };

export default function AdminServicesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">سرویس‌ها</h1>
      <EmptyState
        icon={Sparkles}
        title="سرویس‌ها و لاین‌ها"
        description="مدیریت داینامیک سرویس‌ها، مدت‌ها و قیمت‌ها در این بخش ساخته می‌شود."
      />
    </div>
  );
}
