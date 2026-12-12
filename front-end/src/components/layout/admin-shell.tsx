"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Stethoscope,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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

function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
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

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-border/60 bg-card px-4 py-3">
          <div className="flex items-center gap-2 md:hidden">
            <span className="font-bold text-primary">{siteConfig.name}</span>
          </div>
          <div className="hidden text-sm text-muted-foreground md:block">پنل مدیریت</div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user?.name ?? user?.phone ?? ""}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              <LogOut className="size-4" aria-hidden="true" />
              خروج
            </Button>
          </div>
        </header>

        <div className="border-b border-border/60 bg-sidebar p-2 md:hidden">
          <div className="flex gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
