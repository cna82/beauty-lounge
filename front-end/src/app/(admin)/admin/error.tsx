"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/states/error-state";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="خطا در بارگذاری پنل"
      description="دریافت اطلاعات این بخش ناموفق بود. لطفاً دوباره تلاش کنید."
      action={
        <Button variant="brand" onClick={() => retry()}>
          <RotateCcw className="size-4" />
          تلاش دوباره
        </Button>
      }
    />
  );
}
