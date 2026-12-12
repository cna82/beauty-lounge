"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FullPageLoader } from "@/components/full-page-loader";
import { useMe } from "@/features/auth/hooks";
import { hasRole, homePathForRoles } from "@/features/auth/roles";
import type { Role } from "@/features/auth/types";

/**
 * Client-side role guard. This is a UX helper only: the backend always
 * enforces authorization on every protected endpoint.
 */
export function RoleGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, isLoading } = useMe();

  const allowed = user ? hasRole(user.roles, role) : false;

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }
    if (!hasRole(user.roles, role)) {
      router.replace(homePathForRoles(user.roles));
    }
  }, [user, isLoading, role, router]);

  if (isLoading || !allowed) {
    return <FullPageLoader />;
  }

  return <>{children}</>;
}
