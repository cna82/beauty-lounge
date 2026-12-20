"use client";

import { Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";
import { NotificationsPopover } from "./notifications-popover";
import { UserMenu } from "./user-menu";

export function Topbar({
  onOpenSearch,
  onOpenMobileNav,
}: {
  onOpenSearch: () => void;
  onOpenMobileNav: () => void;
}) {
  return (
    <header className="sticky top-0 z-[var(--z-sticky)] flex h-16 items-center gap-3 border-b border-border/80 bg-card px-3 shadow-[0_1px_2px_rgb(13_26_9/0.04)] sm:px-5 lg:px-7">
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        aria-label="باز کردن منو"
        onClick={onOpenMobileNav}
      >
        <Menu className="size-5" />
      </Button>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="font-heading text-sm font-semibold text-foreground md:hidden">
          {siteConfig.name}
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="جستجوی سریع"
          className="group/search flex h-10 items-center gap-2 rounded-xl border border-border/80 bg-surface-2/60 px-2 text-caption text-muted-foreground transition-colors outline-none hover:border-primary/30 hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:w-60 sm:px-3"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="hidden flex-1 text-start sm:inline">جستجوی سریع…</span>
          <kbd className="hidden shrink-0 rounded-md border border-border/80 bg-card px-1.5 py-0.5 font-mono text-[0.625rem] text-muted-foreground sm:inline-block">
            ⌘K
          </kbd>
        </button>

        <NotificationsPopover />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
