import Link from "next/link";
import { Compass, Home, LogIn } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";

export const metadata = { title: "صفحه یافت نشد" };

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="animate-drift absolute start-1/2 -top-40 size-[30rem] -translate-x-1/2 rounded-full bg-primary/[0.12] blur-3xl" />
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(60%_50%_at_50%_40%,#000,transparent)] opacity-30" />
      </div>

      <div className="absolute end-4 top-4">
        <ThemeToggle />
      </div>

      <span className="text-gradient-brand font-heading text-[5.5rem] leading-none font-bold tracking-tighter">
        ۴۰۴
      </span>

      <div className="mt-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
        <Compass className="size-7" aria-hidden="true" />
      </div>

      <h1 className="mt-4 text-title">صفحه پیدا نشد</h1>
      <p className="mt-2 max-w-md text-caption leading-7 text-muted-foreground">
        آدرسی که وارد کرده‌اید وجود ندارد یا جابه‌جا شده است.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonVariants({ variant: "brand" })}>
          <Home className="size-4" />
          بازگشت به خانه
        </Link>
        <Link href="/login" className={buttonVariants({ variant: "outline" })}>
          <LogIn className="size-4" />
          ورود به {siteConfig.name}
        </Link>
      </div>
    </main>
  );
}
