import { ContactMessagesPanel } from "@/features/public-inbox/components/contact-messages-panel";

export const instant = false;
export const metadata = { title: "پیام‌های تماس" };

export default function AdminInboxPage() {
  return <ContactMessagesPanel />;
}
