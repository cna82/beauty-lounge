import { BookingRequestsPanel } from "@/features/public-inbox/components/booking-requests-panel";

export const instant = false;
export const metadata = { title: "درخواست‌های رزرو" };

export default function AdminInboxBookingsPage() {
  return <BookingRequestsPanel />;
}
