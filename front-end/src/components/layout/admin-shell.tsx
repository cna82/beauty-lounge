"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Stethoscope,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLogout, useMe } from "@/features/auth/hooks";
import { siteConfig } from "@/config/site";

const navItems = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard },
  { href: "/admin/users", label: "کاربران", icon: Users },
  { href: "/admin/customers", label: "مشتریان", icon: UserRound },
  { href: "/admin/visits", label: "خدمات انجام‌شده", icon: ClipboardList },
  { href: "/admin/experts", label: "کارشناسان", icon: Stethoscope },
  { href: "/admin/services", label: "سرویس‌ها", icon: Sparkles },
  { href: "/admin/scheduling", label: "برنامه کاری", icon: CalendarClock },
  { href: "/admin/appointments", label: "نوبت‌ها", icon: CalendarDays },
  { href: "/admin/reports", label: "گزارش‌ها", icon: BarChart3 },
  { href: "/admin/settings", label: "تنظیمات", icon: Settings },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1" aria-label="ناوبری پنل مدیریت">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { data: user } = useMe();
  const logout = useLogout();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="hidden w-64 shrink-0 flex-col gap-6 border-e border-sidebar-border bg-sidebar p-4 text-sidebar-foreground md:flex">
        <div className="flex items-center gap-2 px-2 py-3">
          <span className="text-lg font-bold text-sidebar-primary">{siteConfig.name}</span>
        </div>
        <NavLinks />
        <div className="mt-auto rounded-lg bg-sidebar-accent/50 p-3 text-xs text-sidebar-foreground/80">
          پنل مدیریت
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-[var(--z-sticky)] flex items-center justify-between gap-3 border-b border-border/60 bg-card/95 px-3 py-3 backdrop-blur md:px-4">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="md:hidden"
                    aria-label="باز کردن منو"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-72 gap-0 bg-sidebar p-0 text-sidebar-foreground"
              >
                <SheetTitle className="flex items-center gap-2 px-4 py-4 text-lg font-bold text-sidebar-primary">
                  {siteConfig.name}
                </SheetTitle>
                <div className="px-3">
                  <NavLinks onNavigate={() => setMobileOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
            <span className="font-bold text-primary md:hidden">{siteConfig.name}</span>
            <span className="hidden text-sm text-muted-foreground md:block">پنل مدیریت</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:block">
              {user?.name ?? user?.phone ?? ""}
            </span>
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">خروج</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <div key={pathname} className="animate-content-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
