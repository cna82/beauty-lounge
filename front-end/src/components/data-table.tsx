"use client";

import * as React from "react";
import { Rows2, Rows3 } from "lucide-react";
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

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  className?: string;
  render: (row: T) => React.ReactNode;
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

/**
 * Presentation table with three states (loading, empty, error) and a dedicated
 * mobile card layout so small screens are not a squeezed desktop table.
 * The header stays visible while scrolling and the row actions appear on hover
 * (but remain reachable by keyboard).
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
}: {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  emptyMessage?: string;
  rowKey: (row: T, index: number) => React.Key;
  className?: string;
  /** Optional card title rendered in the table's header strip. */
  title?: React.ReactNode;
  /** Optional actions rendered at the end of the header strip. */
  toolbar?: React.ReactNode;
  density?: "comfortable" | "compact";
  onRowClick?: (row: T) => void;
  stickyHeader?: boolean;
  /** Shows the row-density toggle in the header strip. */
  densityToggle?: boolean;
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
    <div className={cn("space-y-3", className)}>
      {showHeaderStrip ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title ? (
            <h2 className="shrink-0 text-subheading font-semibold tracking-tight">{title}</h2>
          ) : null}
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            {toolbar}
            {densityToggle ? (
              <Button
                variant="ghost"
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

      {/* Desktop / tablet: full table */}
      <div className="hidden overflow-hidden rounded-xl bg-card shadow-soft ring-1 ring-foreground/[0.07] sm:block dark:ring-foreground/10">
        <Table
          containerClassName={
            stickyHeader ? "max-h-[min(72svh,46rem)] overflow-y-auto overscroll-contain" : undefined
          }
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn(
                    column.className,
                    hideOnTabletClass(column),
                    stickyHeader && "sticky top-0 z-[1]",
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableRowsSkeleton columns={columns.length} /> : null}

            {showEmpty ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="py-14 text-center text-muted-foreground"
                >
                  {emptyMessage}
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
                          compact ? "py-2" : "py-3.5",
                          column.header === "" &&
                            "opacity-70 transition-opacity duration-150 group-focus-within/row:opacity-100 group-hover/row:opacity-100",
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

      {/* Mobile: stacked cards */}
      <div className="space-y-3 sm:hidden">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-xl" />
            ))
          : null}

        {showEmpty ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-caption text-muted-foreground">
            {emptyMessage}
          </div>
        ) : null}

        {showRows
          ? rows.map((row, index) => (
              <div
                key={rowKey(row, index)}
                className="rounded-xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.07] dark:ring-foreground/10"
              >
                {cardTitle ? (
                  <div className="font-medium tracking-tight">{cardTitle.render(row)}</div>
                ) : null}

                {details.length ? (
                  <dl className="mt-3 space-y-2">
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

function hideOnTabletClass<T>(column: Column<T>) {
  return column.hideOnTablet ? "hidden lg:table-cell" : undefined;
}
