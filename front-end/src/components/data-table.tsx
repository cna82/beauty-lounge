import * as React from "react";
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
}: {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  emptyMessage?: string;
  rowKey: (row: T, index: number) => React.Key;
  className?: string;
}) {
  const { title, details, actions } = resolveCardLayout(columns);
  const showEmpty = !loading && !error && rows.length === 0;
  const showRows = !loading && !error && rows.length > 0;

  if (error) {
    return (
      <ErrorState
        className={className}
        description="دریافت اطلاعات ناموفق بود."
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
    <>
      {/* Desktop / tablet: full table */}
      <div
        className={cn(
          "hidden overflow-hidden rounded-xl border border-border bg-card shadow-soft sm:block",
          className,
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.key} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableRowsSkeleton columns={columns.length} /> : null}

            {showEmpty ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-10 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : null}

            {showRows
              ? rows.map((row, index) => (
                  <TableRow key={rowKey(row, index)}>
                    {columns.map((column) => (
                      <TableCell key={column.key} className={column.className}>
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
      <div className={cn("space-y-3 sm:hidden", className)}>
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))
          : null}

        {showEmpty ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : null}

        {showRows
          ? rows.map((row, index) => (
              <div
                key={rowKey(row, index)}
                className="rounded-xl border border-border bg-card p-4 shadow-soft"
              >
                {title ? <div className="font-medium">{title.render(row)}</div> : null}

                {details.length ? (
                  <dl className="mt-3 space-y-2">
                    {details.map((column) => (
                      <div
                        key={column.key}
                        className="flex items-center justify-between gap-3 text-sm"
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
    </>
  );
}
