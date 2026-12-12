"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Service, ServiceLine } from "@/features/services/types";
import { useSyncExpertServices, useUpdateExpert } from "../hooks";
import type { ExpertDetail } from "../types";

export function ExpertForm({
  expert,
  lines,
  services,
}: {
  expert: ExpertDetail;
  lines: ServiceLine[];
  services: Service[];
}) {
  const [bio, setBio] = useState(expert.bio ?? "");
  const [isActive, setIsActive] = useState(expert.is_active);
  const [selected, setSelected] = useState<number[]>(expert.service_ids);

  const update = useUpdateExpert(expert.id);
  const syncServices = useSyncExpertServices(expert.id);
  const submitting = update.isPending || syncServices.isPending;

  function toggleService(id: number) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function onSave() {
    update.mutate(
      { bio: bio ? bio : null, is_active: isActive },
      {
        onSuccess: () => {
          syncServices.mutate(selected);
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">پروفایل</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="e-bio">معرفی / تخصص</Label>
            <Textarea
              id="e-bio"
              rows={3}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <Label htmlFor="e-active">فعال</Label>
            <Switch
              id="e-active"
              checked={isActive}
              onCheckedChange={(checked: boolean) => setIsActive(checked)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">سرویس‌های تخصصی</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {lines.map((line) => {
            const lineServices = services.filter((service) => service.service_line_id === line.id);
            if (lineServices.length === 0) return null;

            return (
              <div key={line.id} className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">{line.name}</div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {lineServices.map((service) => (
                    <label
                      key={service.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-accent"
                    >
                      <input
                        type="checkbox"
                        className="size-4 accent-[var(--primary)]"
                        checked={selected.includes(service.id)}
                        onChange={() => toggleService(service.id)}
                      />
                      <span>{service.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onSave} disabled={submitting}>
          <Save className="size-4" />
          {submitting ? "در حال ذخیره…" : "ذخیره"}
        </Button>
      </div>
    </div>
  );
}
