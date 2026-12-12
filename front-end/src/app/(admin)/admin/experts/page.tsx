import { Stethoscope } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export const metadata = { title: "کارشناسان" };

export default function AdminExpertsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">کارشناسان</h1>
      <EmptyState
        icon={Stethoscope}
        title="لیست کارشناسان"
        description="این بخش برای مدیریت کارشناسان ساخته می‌شود و هنوز داده‌ای ندارد."
      />
    </div>
  );
}
