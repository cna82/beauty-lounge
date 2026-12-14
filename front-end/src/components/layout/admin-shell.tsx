"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { BrandMark } from "@/components/brand/brand-logo";
import { PwaProvider } from "@/components/pwa/pwa-provider";
import { InstallPrompt } from "@/features/pwa/components/install-prompt";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { CommandPalette, useCommandShortcut } from "./command-palette";
import { breadcrumbsForPath } from "./nav-config";
import { SidebarBrand, SidebarCollapseToggle, SidebarNav, SidebarUserCard } from "./sidebar";
import { Topbar } from "./topbar";
import { useSidebarCollapsed } from "./use-sidebar-collapsed";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  useCommandShortcut(openSearch);

  const breadcrumbs = breadcrumbsForPath(pathname);

  return (
    <div className="flex min-h-svh bg-background">
      <PwaProvider />
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 flex-col gap-4 border-e border-sidebar-border bg-sidebar p-3 text-sidebar-foreground transition-[width] duration-300 ease-[var(--ease-swift)] md:flex",
          collapsed ? "w-[4.75rem]" : "w-[17rem]",
        )}
      >
        <div className={cn("flex items-center gap-1", collapsed ? "flex-col" : "justify-between")}>
          <SidebarBrand collapsed={collapsed} />
          <SidebarCollapseToggle collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        </div>

        <SidebarNav collapsed={collapsed} />

        <SidebarUserCard collapsed={collapsed} />
      </aside>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-[17.5rem] gap-4 border-sidebar-border bg-sidebar p-3 text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">منوی ناوبری</SheetTitle>
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 px-1 py-1"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-gold-gradient">
              <BrandMark className="size-6" />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-sm font-semibold">{siteConfig.name}</span>
              <span className="text-[0.6875rem] text-sidebar-muted-foreground">پنل مدیریت</span>
            </span>
          </Link>
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
          <SidebarUserCard />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href="#main-content"
          className="sr-only rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:z-[var(--z-toast)]"
        >
          پرش به محتوای اصلی
        </a>
        <Topbar
          breadcrumbs={breadcrumbs}
          onOpenSearch={openSearch}
          onOpenMobileNav={() => setMobileOpen(true)}
        />

        <main id="main-content" className="flex-1 px-3 py-4 sm:px-5 sm:py-6">
          <div className="mx-auto w-full max-w-[84rem]">
            <InstallPrompt className="mb-4" />
          </div>
          <div key={pathname} className="animate-content-enter mx-auto w-full max-w-[84rem]">
            {children}
          </div>
        </main>
      </div>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
