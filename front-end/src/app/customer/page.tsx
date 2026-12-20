import { RoleGuard } from "@/features/auth/components/role-guard";
import { SimplePanelShell } from "@/components/layout/panel-shell";
import { CustomerAppointmentsPanel } from "@/features/appointments/components/customer-appointments-panel";

export const metadata = { title: "پنل مشتری" };

export default function CustomerPage() {
  return (
    <RoleGuard role="customer">
      <SimplePanelShell title="پنل مشتری" subtitle="مشتری">
        <CustomerAppointmentsPanel />
      </SimplePanelShell>
    </RoleGuard>
  );
}
