import { ServiceFormPage } from "@/features/services/components/service-form-page";

export const instant = false;
export const metadata = { title: "افزودن سرویس" };

export default function AdminNewServicePage() {
  return <ServiceFormPage />;
}
