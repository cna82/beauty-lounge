import { RoleGuard } from "@/features/auth/components/role-guard";
import { AdminShell } from "@/components/layout/admin-shell";

export const metadata = {
  title: "پنل مدیریت",
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RoleGuard role="admin">
      <AdminShell>{children}</AdminShell>
    </RoleGuard>
  );
}
