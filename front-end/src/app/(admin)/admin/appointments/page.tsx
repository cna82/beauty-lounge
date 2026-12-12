import { CalendarDays } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

export const metadata = { title: "نوبت‌ها" };

export default function AdminAppointmentsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">نوبت‌ها</h1>
      <EmptyState
        icon={CalendarDays}
        title="مدیریت نوبت‌ها"
        description="برنامه‌ریزی، تقویم و مدیریت نوبت‌ها در این بخش ساخته می‌شود."
      />
    </div>
  );
}
