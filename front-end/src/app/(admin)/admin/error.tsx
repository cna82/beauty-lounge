"use client";

import { useEffect } from "react";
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
      action={<Button onClick={() => retry()}>تلاش دوباره</Button>}
    />
  );
}
