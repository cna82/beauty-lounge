import { UserFormPage } from "@/features/users/components/user-form-page";

export const instant = false;
export const metadata = { title: "ویرایش کاربر" };

export default function AdminEditUserPage() {
  return <UserFormPage />;
}
