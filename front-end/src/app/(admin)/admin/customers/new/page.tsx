import { NewCustomerView } from "@/features/customers/components/new-customer-view";

export const instant = false;
export const metadata = { title: "افزودن مشتری" };

export default function AdminNewCustomerPage() {
  return <NewCustomerView />;
}
