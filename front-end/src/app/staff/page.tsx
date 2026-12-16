import { MyTasks } from "@/features/tasks/components/my-tasks";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { SimplePanelShell } from "@/components/layout/panel-shell";

export const metadata = { title: "پنل کارشناس" };

export default function StaffPage() {
  return (
    <RoleGuard role="expert">
      <SimplePanelShell title="وظایف من" subtitle="پنل کارشناس">
        <MyTasks />
      </SimplePanelShell>
    </RoleGuard>
  );
}
