"use client";

import { Fragment } from "react";
import { Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";
import { NotificationsPopover } from "./notifications-popover";
import { UserMenu } from "./user-menu";

export function Topbar({
  breadcrumbs,
  onOpenSearch,
  onOpenMobileNav,
}: {
  breadcrumbs: { label: string; href?: string }[];
  onOpenSearch: () => void;
  onOpenMobileNav: () => void;
}) {
  return (
    <header className="sticky top-0 z-[var(--z-sticky)] flex h-14 items-center gap-3 border-b border-border/70 glass px-3 sm:h-16 sm:px-5">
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
        <Breadcrumb className="hidden min-w-0 md:block">
          <BreadcrumbList>
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <Fragment key={`${crumb.label}-${index}`}>
                  {index > 0 ? <BreadcrumbSeparator /> : null}
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={crumb.href ?? "/admin"}>{crumb.label}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
        <span className="font-heading text-sm font-semibold text-primary md:hidden">
          {siteConfig.name}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="جستجوی سریع"
          className="group/search flex h-8 items-center gap-2 rounded-lg border border-border bg-card/70 px-2 text-caption text-muted-foreground shadow-2xs transition-colors outline-none hover:border-primary/25 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 sm:h-9 sm:w-56 sm:px-3"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="hidden flex-1 text-start sm:inline">جستجوی سریع…</span>
          <kbd className="hidden shrink-0 rounded border border-border bg-surface-2 px-1 py-0.5 font-mono text-[0.625rem] sm:inline-block">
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
