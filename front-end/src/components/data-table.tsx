"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox, Rows2, Rows3 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/states/error-state";
import { TableRowsSkeleton } from "@/components/states/loading-skeletons";
import { cn } from "@/lib/utils";

export type SortDir = "asc" | "desc";

export type SortState = { by: string; dir: SortDir };

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  className?: string;
  render: (row: T) => React.ReactNode;
  /** When set, the header becomes a server-sort control with this API value. */
  sortKey?: string;
  /**
   * Mobile card role. Defaults: first titled column becomes the card title,
   * the rest become label/value detail rows, and header-less columns (actions)
   * are rendered in the card footer.
   */
  cardRole?: "title" | "detail" | "hidden";
  /** Hide this column on narrow desktop widths (kept in the mobile card). */
  hideOnTablet?: boolean;
};

function resolveCardLayout<T>(columns: Column<T>[]) {
  const title =
    columns.find((column) => column.cardRole === "title") ??
    columns.find((column) => column.header !== "");
  const details = columns.filter(
    (column) =>
      column !== title &&
      column.cardRole !== "hidden" &&
      column.cardRole !== "title" &&
      column.header !== "",
  );
  const actions = columns.filter((column) => column.header === "" && column.cardRole !== "hidden");

  return { title, details, actions };
}

function hideOnTabletClass<T>(column: Column<T>) {
  return column.hideOnTablet ? "hidden lg:table-cell" : undefined;
}

/**
 * World-class data presentation: a refined table surface on desktop and
 * spacious summary cards on mobile, with loading, empty and error states.
 */
export function DataTable<T>({
  columns,
  rows,
  loading,
  error,
  onRetry,
  emptyMessage = "موردی یافت نشد.",
  rowKey,
  className,
  title,
  toolbar,
  density: densityProp = "comfortable",
  onRowClick,
  stickyHeader = true,
  densityToggle = false,
  sort,
  onSortChange,
}: {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  emptyMessage?: string;
  rowKey: (row: T, index: number) => React.Key;
  className?: string;
  title?: React.ReactNode;
  toolbar?: React.ReactNode;
  density?: "comfortable" | "compact";
  onRowClick?: (row: T) => void;
  stickyHeader?: boolean;
  densityToggle?: boolean;
  /** Current server-side sort; null/undefined means the API default. */
  sort?: SortState | null;
  /** Called when the user toggles a sortable header. */
  onSortChange?: (sort: SortState) => void;
}) {
  const { title: cardTitle, details, actions } = resolveCardLayout(columns);
  const showEmpty = !loading && !error && rows.length === 0;
  const showRows = !loading && !error && rows.length > 0;
  const [densityState, setDensityState] = React.useState<"comfortable" | "compact">(densityProp);
  const compact = densityState === "compact";
  const showHeaderStrip = Boolean(title || toolbar || densityToggle);

  if (error) {
    return (
      <ErrorState
        className={className}
        title="بارگذاری ناموفق"
        description="دریافت اطلاعات با مشکل مواجه شد."
        action={
          onRetry ? (
            <Button variant="outline" size="sm" onClick={onRetry}>
              تلاش دوباره
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className={cn("space-y-3.5", className)}>
      {showHeaderStrip ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title ? (
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-primary/70" aria-hidden="true" />
              <h2 className="shrink-0 text-subheading font-semibold">{title}</h2>
            </div>
          ) : null}
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            {toolbar}
            {densityToggle ? (
              <Button
                variant="outline"
                size="icon-sm"
                className="hidden text-muted-foreground sm:inline-flex"
                aria-label={compact ? "نمایش راحت‌تر ردیف‌ها" : "نمایش فشرده‌تر ردیف‌ها"}
                onClick={() => setDensityState(compact ? "comfortable" : "compact")}
              >
                {compact ? <Rows3 className="size-4" /> : <Rows2 className="size-4" />}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Desktop / tablet */}
      <div className="hidden overflow-hidden rounded-2xl border border-border/75 bg-card shadow-soft sm:block">
        <Table
          containerClassName={
            stickyHeader
              ? "max-h-[min(74svh,52rem)] overflow-auto overscroll-contain"
              : "overflow-x-auto"
          }
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => {
                const active = column.sortKey !== undefined && sort?.by === column.sortKey;
                const dir = active ? sort.dir : undefined;

                return (
                  <TableHead
                    key={column.key}
                    aria-sort={
                      active
                        ? dir === "asc"
                          ? "ascending"
                          : "descending"
                        : column.sortKey
                          ? "none"
                          : undefined
                    }
                    className={cn(
                      column.className,
                      hideOnTabletClass(column),
                      stickyHeader && "sticky top-0 z-[1]",
                    )}
                  >
                    {column.sortKey && onSortChange ? (
                      <button
                        type="button"
                        aria-label={`مرتب‌سازی بر اساس ${typeof column.header === "string" ? column.header : column.sortKey}`}
                        onClick={() => {
                          if (active && dir === "asc") {
                            onSortChange({ by: column.sortKey!, dir: "desc" });
                          } else if (active && dir === "desc") {
                            onSortChange({ by: column.sortKey!, dir: "asc" });
                          } else {
                            onSortChange({ by: column.sortKey!, dir: "asc" });
                          }
                        }}
                        className="group/sort inline-flex items-center gap-1 rounded-sm text-start transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        {column.header}
                        {active ? (
                          dir === "asc" ? (
                            <ArrowUp className="size-3.5 text-primary" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="size-3.5 text-primary" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown
                            className="size-3.5 text-muted-foreground/60 opacity-0 transition-opacity group-hover/sort:opacity-100"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableRowsSkeleton columns={columns.length} /> : null}

            {showEmpty ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="border-b-0 py-16 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center gap-2.5 text-muted-foreground">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-surface-2 text-muted-foreground/70">
                      <Inbox className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-caption">{emptyMessage}</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}

            {showRows
              ? rows.map((row, index) => (
                  <TableRow
                    key={rowKey(row, index)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "group/row",
                      onRowClick && "cursor-pointer",
                      "[&:last-child>td]:border-b-0",
                    )}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={cn(
                          column.className,
                          hideOnTabletClass(column),
                          compact ? "py-2.5" : "py-3.5",
                          column.header === "" &&
                            "opacity-75 transition-opacity duration-150 group-focus-within/row:opacity-100 group-hover/row:opacity-100",
                        )}
                      >
                        {column.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : null}
          </TableBody>
        </Table>
      </div>

      {/* Mobile */}
      <div className="space-y-2.5 sm:hidden">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-2xl" />
            ))
          : null}

        {showEmpty ? (
          <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center text-caption text-muted-foreground">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-surface-2 text-muted-foreground/70">
              <Inbox className="size-5" aria-hidden="true" />
            </span>
            {emptyMessage}
          </div>
        ) : null}

        {showRows
          ? rows.map((row, index) => (
              <div
                key={rowKey(row, index)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "rounded-2xl border border-border/70 bg-card p-4 shadow-soft",
                  onRowClick && "cursor-pointer",
                )}
              >
                {cardTitle ? <div className="font-medium">{cardTitle.render(row)}</div> : null}

                {details.length ? (
                  <dl className="mt-3 space-y-2.5">
                    {details.map((column) => (
                      <div
                        key={column.key}
                        className="flex items-center justify-between gap-3 text-caption"
                      >
                        <dt className="shrink-0 text-muted-foreground">{column.header}</dt>
                        <dd className="text-end">{column.render(row)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                {actions.length ? (
                  <div className="mt-4 flex justify-end gap-1 border-t border-border/60 pt-3">
                    {actions.map((column) => (
                      <React.Fragment key={column.key}>{column.render(row)}</React.Fragment>
                    ))}
                  </div>
                ) : null}
              </div>
            ))
          : null}
      </div>
    </div>
  );
}
