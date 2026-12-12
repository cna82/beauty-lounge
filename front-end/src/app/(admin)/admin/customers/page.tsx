import { CustomersPanel } from "@/features/customers/components/customers-panel";

export const instant = false;
export const metadata = { title: "مشتریان" };

export default function AdminCustomersPage() {
  return <CustomersPanel />;
}
