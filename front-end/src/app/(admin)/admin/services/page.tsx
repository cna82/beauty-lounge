"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { LinesSection } from "@/features/services/components/lines-section";
import { ServicesSection } from "@/features/services/components/services-section";

export default function AdminServicesPage() {
  const [tab, setTab] = useState<"services" | "lines">("services");

  return (
    <div className="space-y-6">
      <PageHeader title="سرویس‌ها" description="مدیریت لاین‌ها، سرویس‌ها، مدت و قیمت" />

      <div className="inline-flex gap-1 rounded-lg bg-muted p-1">
        <Button
          variant={tab === "services" ? "default" : "ghost"}
          size="sm"
          onClick={() => setTab("services")}
        >
          سرویس‌ها
        </Button>
        <Button
          variant={tab === "lines" ? "default" : "ghost"}
          size="sm"
          onClick={() => setTab("lines")}
        >
          لاین‌ها
        </Button>
      </div>

      {tab === "services" ? <ServicesSection /> : <LinesSection />}
    </div>
  );
}
