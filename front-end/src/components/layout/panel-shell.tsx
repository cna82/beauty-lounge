"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/brand/brand-logo";
import { PwaProvider } from "@/components/pwa/pwa-provider";
import { InstallPrompt } from "@/features/pwa/components/install-prompt";
import { siteConfig } from "@/config/site";
import { UserMenu } from "./user-menu";

/**
 * Minimal chrome for the staff/customer panels that are not built yet:
 * brand, theme switch and the account menu, plus a centered content column.
 */
export function SimplePanelShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <PwaProvider />
      <header className="sticky top-0 z-[var(--z-sticky)] border-b border-border/80 bg-card">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center gap-3 px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-gold-gradient shadow-brand">
              <BrandMark className="size-6" />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-sm font-semibold">{siteConfig.name}</span>
              <span className="text-[0.6875rem] text-muted-foreground">{subtitle ?? title}</span>
            </span>
          </Link>
          <div className="ms-auto flex items-center gap-1.5">
            <ThemeToggle />
            <UserMenu compact />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <h1 className="mb-5 text-title">{title}</h1>
        <InstallPrompt className="mb-4" />
        <div className="animate-content-enter">{children}</div>
      </main>
    </div>
  );
}
