import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Generic page-level skeleton: header + optional stat cards + a content block. */
export function PageSkeleton({
  withStats = true,
  className,
}: {
  withStats?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("space-y-5", className)} aria-busy="true">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>

      {withStats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : null}

      <div className="space-y-4">
        <Skeleton className="h-9 w-full max-w-md rounded-lg" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>

      <span className="sr-only">در حال بارگذاری…</span>
    </div>
  );
}

/** Skeleton rows used inside tables while data loads. */
export function TableRowsSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: columns }).map((_, columnIndex) => (
            <td key={columnIndex} className="border-b border-border/60 px-3 py-3.5">
              <Skeleton className={cn("h-4", columnIndex === 0 ? "w-28" : "w-full max-w-24")} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
