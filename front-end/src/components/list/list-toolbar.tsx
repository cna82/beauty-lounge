import { cn } from "@/lib/utils";

/**
 * Consistent toolbar row for list screens: search + filters + primary action.
 * Wraps on small screens instead of overflowing horizontally.
 */
export function ListToolbar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("flex flex-wrap items-center gap-2", className)}>{children}</div>;
}
