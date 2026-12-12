"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/states/error-state";

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center p-6">
      <ErrorState
        title="خطای غیرمنتظره"
        description="مشکلی در بارگذاری این بخش رخ داد. می‌توانید دوباره تلاش کنید."
        action={<Button onClick={() => retry()}>تلاش دوباره</Button>}
      />
    </div>
  );
}
