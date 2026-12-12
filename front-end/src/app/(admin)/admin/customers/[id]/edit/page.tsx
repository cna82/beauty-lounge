import { EditCustomerView } from "@/features/customers/components/edit-customer-view";

export const instant = false;
export const metadata = { title: "ویرایش مشتری" };

export default function AdminEditCustomerPage() {
  return <EditCustomerView />;
}
