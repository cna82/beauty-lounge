"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";
import { ButtonLink } from "@/components/site/primitives";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="bg-cream relative flex min-h-[72svh] items-center overflow-hidden py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob absolute start-1/2 -top-24 size-[24rem] -translate-x-1/2 bg-destructive/10 blur-3xl" />
      </div>

      <div className="site-container-narrow relative text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-destructive/20 bg-destructive/5 text-destructive">
          <TriangleAlert aria-hidden="true" className="size-7" />
        </span>
        <h1 className="display text-jade-deep mt-5 text-[clamp(1.7rem,3.6vw,2.6rem)]">
          خطای غیرمنتظره
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[0.86rem] leading-8 text-muted-foreground">
          در نمایش این صفحه مشکلی پیش آمد. می‌توانید دوباره تلاش کنید یا به صفحهٔ اصلی برگردید. اگر
          مشکل ادامه داشت، با کلینیک تماس بگیرید.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn btn-jade">
            <RotateCcw aria-hidden="true" className="size-4" />
            تلاش دوباره
          </button>
          <ButtonLink href="/" variant="outline">
            <Home aria-hidden="true" className="size-4" />
            صفحهٔ اصلی
          </ButtonLink>
        </div>
        <Link
          href="/contact"
          className="text-jade hover:text-jade-deep mt-5 inline-block text-[0.78rem] font-medium transition-colors"
        >
          تماس با پشتیبانی کلینیک
        </Link>
      </div>
    </section>
  );
}
