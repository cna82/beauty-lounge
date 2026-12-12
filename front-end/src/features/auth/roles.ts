import type { Role } from "./types";

/** Where each role lands after a successful login. */
export function homePathForRoles(roles: string[]): string {
  if (roles.includes("admin")) return "/admin";
  if (roles.includes("expert")) return "/staff";

  return "/customer";
}

export function hasRole(roles: string[], role: Role): boolean {
  return roles.includes(role);
}
