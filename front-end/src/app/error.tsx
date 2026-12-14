"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute start-1/2 -top-40 size-[28rem] -translate-x-1/2 rounded-full bg-destructive/[0.12] blur-3xl" />
      </div>

      <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/15">
        <TriangleAlert className="size-7" aria-hidden="true" />
      </div>

      <h1 className="mt-5 text-title">خطای غیرمنتظره</h1>
      <p className="mt-2 max-w-md text-caption leading-7 text-muted-foreground">
        مشکلی در بارگذاری این بخش رخ داد. می‌توانید دوباره تلاش کنید یا به صفحهٔ اصلی بازگردید.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button className={buttonVariants({ variant: "brand" })} onClick={() => retry()}>
          <RotateCcw className="size-4" />
          تلاش دوباره
        </button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          <Home className="size-4" />
          بازگشت به خانه
        </Link>
      </div>
    </main>
  );
}
