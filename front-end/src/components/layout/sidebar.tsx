"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight, LogOut } from "lucide-react";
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
      className="flex items-center gap-2.5 rounded-xl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60"
      aria-label={siteConfig.name}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-gradient shadow-soft">
        <BrandMark className="size-6" />
      </span>
      {!collapsed ? (
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-heading text-sm font-semibold text-sidebar-foreground">
            {siteConfig.name}
          </span>
          <span className="truncate text-[0.6875rem] text-sidebar-muted-foreground">
            پنل مدیریت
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
        "group/nav relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-[color,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60",
        collapsed && "justify-center px-0",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/55 hover:text-sidebar-accent-foreground",
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute -start-2.5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-sidebar-primary"
        />
      ) : null}
      <Icon className="size-[18px] shrink-0" aria-hidden="true" />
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
      className={cn("flex flex-1 flex-col gap-5 overflow-y-auto py-1", collapsed && "gap-3")}
      aria-label="ناوبری پنل مدیریت"
    >
      {adminNavSections.map((section) => (
        <div key={section.id} className="flex flex-col gap-1">
          {collapsed ? (
            <span className="mx-auto my-1 h-px w-6 bg-sidebar-border" aria-hidden="true" />
          ) : (
            <span className="px-3 pb-1 text-[0.6875rem] font-semibold tracking-wider text-sidebar-muted-foreground/80 uppercase">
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
              className="mx-auto w-full text-sidebar-foreground hover:bg-sidebar-accent/60"
              aria-label="حساب کاربری"
            />
          }
        >
          <Avatar size="sm">
            <AvatarFallback className="bg-gold-gradient text-[0.6875rem] font-bold text-sidebar-primary-foreground">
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
    <div className="flex items-center gap-2.5 rounded-xl bg-sidebar-accent/45 p-2.5">
      <Avatar size="sm">
        <AvatarFallback className="bg-gold-gradient text-[0.6875rem] font-bold text-sidebar-primary-foreground">
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-caption font-medium text-sidebar-foreground">{name}</p>
        {role ? (
          <p className="truncate text-[0.6875rem] text-sidebar-muted-foreground">{role}</p>
        ) : null}
      </div>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              className="text-sidebar-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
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
            className="text-sidebar-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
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
