"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OfflineRetry() {
  return (
    <Button
      variant="brand"
      size="lg"
      className="w-full sm:w-auto"
      onClick={() => window.location.reload()}
    >
      <RotateCw aria-hidden="true" className="size-4" />
      تلاش دوباره
    </Button>
  );
}
