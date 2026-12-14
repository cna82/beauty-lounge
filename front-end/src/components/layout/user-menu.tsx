"use client";

import { LogOut, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout, useMe } from "@/features/auth/hooks";
import { roleLabel } from "@/features/users/types";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]).join("") || "؟";
}

/** Account menu in the top bar: identity, roles and sign out. */
export function UserMenu({ compact = false }: { compact?: boolean }) {
  const { data: user } = useMe();
  const logout = useLogout();

  const name = user?.name ?? user?.phone ?? "کاربر";
  const roles = user?.roles ?? [];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size={compact ? "icon-sm" : "sm"}
            className="gap-2 px-1.5 text-foreground/80 sm:px-2"
            aria-label="حساب کاربری"
          />
        }
      >
        <Avatar size="sm" className="after:hidden">
          <AvatarFallback className="bg-primary/12 text-[0.6875rem] font-semibold text-primary">
            {initials(name)}
          </AvatarFallback>
        </Avatar>
        {!compact ? (
          <span className="hidden max-w-32 truncate text-caption font-medium sm:inline">
            {name}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-56">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar>
            <AvatarFallback className="bg-primary/12 font-semibold text-primary">
              {initials(name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name}</p>
            {user?.phone ? (
              <bdi dir="ltr" className="block truncate text-caption text-muted-foreground">
                {user.phone}
              </bdi>
            ) : null}
          </div>
        </div>

        {roles.length ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled className="gap-2 text-muted-foreground">
              <ShieldCheck className="size-4" />
              {roles.map((role) => roleLabel(role)).join("، ")}
            </DropdownMenuItem>
          </>
        ) : null}

        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="gap-2"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut className="size-4" />
          {logout.isPending ? "در حال خروج…" : "خروج از حساب"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
