import { UsersPanel } from "@/features/users/components/users-panel";

export const instant = false;
export const metadata = { title: "کاربران" };

export default function AdminUsersPage() {
  return <UsersPanel />;
}
