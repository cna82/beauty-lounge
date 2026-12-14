"use client";

import { useState } from "react";
import { Layers, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SegmentedControl } from "@/components/ui/segmented";
import { LinesSection } from "@/features/services/components/lines-section";
import { ServicesSection } from "@/features/services/components/services-section";

export function ServicesPanel() {
  const [tab, setTab] = useState<"services" | "lines">("services");

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: "پنل مدیریت", href: "/admin" }, { label: "سرویس‌ها" }]}
        title="سرویس‌ها"
        description="مدیریت لاین‌ها، سرویس‌ها، مدت و قیمت"
        actions={
          <SegmentedControl
            ariaLabel="انتخاب بخش سرویس‌ها"
            value={tab}
            onValueChange={setTab}
            options={[
              { value: "services", label: "سرویس‌ها", icon: Sparkles },
              { value: "lines", label: "لاین‌ها", icon: Layers },
            ]}
          />
        }
      />

      {tab === "services" ? <ServicesSection /> : <LinesSection />}
    </div>
  );
}
