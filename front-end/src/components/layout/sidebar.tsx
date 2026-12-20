"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight, LogOut, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BrandMark } from "@/components/brand/brand-logo";
import { useLogout, useMe } from "@/features/auth/hooks";
import { roleLabel } from "@/features/users/types";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { adminNavSections, isNavItemActive } from "./nav-config";

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("") || "؟"
  );
}

export function SidebarBrand({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link
      href="/admin"
      className="flex min-w-0 items-center gap-3 rounded-2xl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60"
      aria-label={siteConfig.name}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gold-gradient shadow-brand ring-1 ring-white/20">
        <BrandMark className="size-6" />
      </span>
      {!collapsed ? (
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-heading text-[0.95rem] leading-tight font-semibold text-sidebar-foreground">
            {siteConfig.name}
          </span>
          <span className="mt-0.5 truncate text-[0.65rem] font-medium tracking-wide text-sidebar-muted-foreground/80">
            مرکز فرمان کلینیک
          </span>
        </span>
      ) : null}
    </Link>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  collapsed,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = isNavItemActive(pathname, href);

  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/nav relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.8125rem] font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60",
        collapsed && "justify-center px-0",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.08),0_10px_22px_-16px_rgb(0_0_0/0.75)]"
          : "text-sidebar-foreground/72 hover:bg-sidebar-accent/45 hover:text-sidebar-accent-foreground",
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute -start-4 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-sidebar-primary shadow-[0_0_12px_var(--sidebar-primary)]"
        />
      ) : null}
      <Icon
        className={cn("size-[18px] shrink-0 transition-colors", active && "text-sidebar-primary")}
        aria-hidden="true"
      />
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="inline-end">{label}</TooltipContent>
    </Tooltip>
  );
}

export function SidebarNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto py-2 pe-1",
        collapsed && "gap-4 pe-0",
      )}
      aria-label="ناوبری پنل مدیریت"
    >
      {adminNavSections.map((section) => (
        <div key={section.id} className="flex flex-col gap-1">
          {collapsed ? (
            <span
              className="mx-auto my-1 h-px w-7 rounded-full bg-sidebar-border/80"
              aria-hidden="true"
            />
          ) : (
            <span className="mb-1 px-3 text-[0.65rem] font-semibold tracking-wide text-sidebar-muted-foreground/75">
              {section.label}
            </span>
          )}
          {section.items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ))}

      {!collapsed ? (
        <div className="mt-auto rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3">
          <div className="flex items-start gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary/15 text-sidebar-primary">
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.75rem] font-semibold text-sidebar-foreground">پنل هوشمند</p>
              <p className="mt-0.5 text-[0.65rem] leading-5 text-sidebar-muted-foreground/80">
                مدیریت یکپارچه نوبت‌ها، مشتریان و خدمات کلینیک
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </nav>
  );
}

export function SidebarUserCard({ collapsed = false }: { collapsed?: boolean }) {
  const { data: user } = useMe();
  const logout = useLogout();

  const name = user?.name ?? user?.phone ?? "کاربر";
  const role = user?.roles?.[0] ? roleLabel(user.roles[0]) : "";

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="mx-auto w-full rounded-2xl text-sidebar-foreground hover:bg-sidebar-accent/60"
              aria-label="حساب کاربری"
            />
          }
        >
          <Avatar size="sm">
            <AvatarFallback className="bg-gold-gradient text-[0.6875rem] font-bold text-sidebar-primary-foreground ring-2 ring-white/15">
              {initials(name)}
            </AvatarFallback>
          </Avatar>
        </TooltipTrigger>
        <TooltipContent side="inline-end">
          {name}
          {role ? ` — ${role}` : ""}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.045] p-3 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.04)]">
      <Avatar size="sm">
        <AvatarFallback className="bg-gold-gradient text-[0.6875rem] font-bold text-sidebar-primary-foreground ring-2 ring-white/15">
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.8125rem] font-semibold text-sidebar-foreground">{name}</p>
        {role ? (
          <p className="truncate text-[0.6875rem] text-sidebar-muted-foreground">{role}</p>
        ) : null}
      </div>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="rounded-xl text-sidebar-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              aria-label="خروج از حساب"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            />
          }
        >
          <LogOut className="size-4" />
        </TooltipTrigger>
        <TooltipContent side="top">خروج</TooltipContent>
      </Tooltip>
    </div>
  );
}

export function SidebarCollapseToggle({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-xl text-sidebar-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
            aria-label={collapsed ? "باز کردن منو" : "جمع کردن منو"}
            aria-pressed={collapsed}
            onClick={onToggle}
          />
        }
      >
        {collapsed ? <ChevronsLeft className="size-4" /> : <ChevronsRight className="size-4" />}
      </TooltipTrigger>
      <TooltipContent side="inline-end">
        {collapsed ? "باز کردن منو" : "جمع کردن منو"}
      </TooltipContent>
    </Tooltip>
  );
}
