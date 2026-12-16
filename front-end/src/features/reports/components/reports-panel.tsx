"use client";

import { BarChart3, Receipt, Stethoscope } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";
import { ExpertsByLine } from "./experts-by-line";
import { ReportsOverview } from "./reports-overview";
import { VisitsLedgerReport } from "./visits-ledger-report";

export function ReportsPanel() {
  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "گزارش‌ها" }]}
        title="گزارش‌ها"
        description="درآمد، هزینهٔ مصرفی، سود، مشتریان و عملکرد کارشناسان — با بازهٔ تاریخ، لاین و خدمات"
      />

      <Tabs defaultValue="overview">
        <TabsList className="w-full max-w-full overflow-x-auto">
          <TabsTrigger value="overview">
            <BarChart3 className="size-4" />
            نمای کلی
          </TabsTrigger>
          <TabsTrigger value="visits">
            <Receipt className="size-4" />
            دفتر مراجعات
          </TabsTrigger>
          <TabsTrigger value="experts">
            <Stethoscope className="size-4" />
            کارشناسان بر اساس لاین
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ReportsOverview />
        </TabsContent>
        <TabsContent value="visits">
          <VisitsLedgerReport />
        </TabsContent>
        <TabsContent value="experts">
          <ExpertsByLine />
        </TabsContent>
      </Tabs>
    </div>
  );
}
