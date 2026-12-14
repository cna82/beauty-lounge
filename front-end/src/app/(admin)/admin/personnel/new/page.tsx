import { NewPersonnelView } from "@/features/personnel/components/new-personnel-view";

export const instant = false;
export const metadata = { title: "افزودن پرسنل" };

export default function AdminNewPersonnelPage() {
  return <NewPersonnelView />;
}
