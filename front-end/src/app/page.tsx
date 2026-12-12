import { Sparkles, Stethoscope, Activity } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";

const lineIcons = {
  laser: Sparkles,
  doctor: Stethoscope,
  slimming: Activity,
} as const;

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-border/60">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-lg font-bold text-primary">{siteConfig.name}</span>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">کلینیک زیبایی</span>
            <ThemeToggle />
            <Link href="/login" className="text-sm font-medium text-primary hover:underline">
              ورود / ثبت‌نام
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-24 text-center">
        <span className="mb-4 rounded-full bg-accent px-4 py-1 text-sm font-medium text-accent-foreground">
          به بیوتی لانژ خوش آمدید
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{siteConfig.name}</h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
          خدمات تخصصی زیبایی در سه لاین لیزر، دکتر و لاغری.
        </p>
      </section>

      <section id="services" className="mx-auto w-full max-w-5xl px-4 pb-24">
        <h2 className="mb-8 text-center text-2xl font-bold">لاین‌های خدمات</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {siteConfig.serviceLines.map((line) => {
            const Icon = lineIcons[line.key];
            return (
              <div
                key={line.key}
                className="rounded-xl border border-border/70 bg-card p-6 text-center shadow-sm"
              >
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-accent text-primary">
                  <Icon className="size-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold">{line.title}</h3>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-border/60 py-6 text-center text-sm text-muted-foreground">
        {siteConfig.name}
      </footer>
    </main>
  );
}
