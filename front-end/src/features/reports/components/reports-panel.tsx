"use client";

import { BarChart3, Stethoscope, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";
import { CustomersReport } from "./customers-report";
import { ExpertsByLine } from "./experts-by-line";
import { ReportsOverview } from "./reports-overview";

export function ReportsPanel() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "گزارش‌ها" }]}
        title="گزارش‌ها"
        description="درآمد، مشتریان و عملکرد کارشناسان — با بازهٔ تاریخ، لاین و خدمات"
      />

      <Tabs defaultValue="overview">
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="overview">
            <BarChart3 className="size-4" />
            نمای کلی
          </TabsTrigger>
          <TabsTrigger value="customers">
            <Users className="size-4" />
            مشتریان
          </TabsTrigger>
          <TabsTrigger value="experts">
            <Stethoscope className="size-4" />
            کارشناسان بر اساس لاین
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ReportsOverview />
        </TabsContent>
        <TabsContent value="customers">
          <CustomersReport />
        </TabsContent>
        <TabsContent value="experts">
          <ExpertsByLine />
        </TabsContent>
      </Tabs>
    </div>
  );
}
