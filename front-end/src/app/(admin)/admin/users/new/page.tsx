import { UserFormPage } from "@/features/users/components/user-form-page";

export const instant = false;
export const metadata = { title: "افزودن کاربر" };

export default function AdminNewUserPage() {
  return <UserFormPage />;
}
