import Link from "next/link";
import { Compass } from "lucide-react";

export const metadata = { title: "صفحه یافت نشد" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
        <Compass className="size-7" aria-hidden="true" />
      </div>
      <h1 className="text-title">صفحه پیدا نشد</h1>
      <p className="max-w-md text-body text-muted-foreground">
        آدرسی که وارد کرده‌اید وجود ندارد یا جابه‌جا شده است.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        بازگشت به خانه
      </Link>
    </main>
  );
}
