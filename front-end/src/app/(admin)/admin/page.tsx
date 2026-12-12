"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FullPageLoader } from "@/components/full-page-loader";
import { useAdminDashboard } from "@/features/admin/hooks";
import { formatNumber } from "@/lib/format";

export default function AdminDashboardPage() {
  const { data, isLoading, isError } = useAdminDashboard();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (isError || !data) {
    return <p className="text-sm text-destructive">دریافت اطلاعات داشبورد ناموفق بود.</p>;
  }

  const items = [
    { label: "کل کاربران", value: data.users.total },
    { label: "مدیران", value: data.users.admins },
    { label: "کارشناسان", value: data.users.experts },
    { label: "مشتریان", value: data.users.customers },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">داشبورد</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Card key={item.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-2xl font-bold">{formatNumber(item.value)}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
