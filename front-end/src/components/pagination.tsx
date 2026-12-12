"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";

/** Build a small page window, e.g. 1 … 4 5 6 … 20 */
function getPageWindow(current: number, last: number): (number | "ellipsis")[] {
  const candidates = new Set<number>([1, last, current, current - 1, current + 1]);
  const sorted = [...candidates].filter((page) => page >= 1 && page <= last).sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (previous && page - previous > 1) result.push("ellipsis");
    result.push(page);
    previous = page;
  }

  return result;
}

export function Pagination({
  currentPage,
  lastPage,
  total,
  onPageChange,
}: {
  currentPage: number;
  lastPage: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="text-sm text-muted-foreground">{formatNumber(total)} مورد</div>

      {lastPage > 1 ? (
        <nav className="flex items-center gap-1" aria-label="صفحه‌بندی">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="صفحهٔ قبل"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>

          <div className="hidden items-center gap-1 sm:flex">
            {getPageWindow(currentPage, lastPage).map((page, index) =>
              page === "ellipsis" ? (
                <span key={`ellipsis-${index}`} className="px-1 text-sm text-muted-foreground">
                  …
                </span>
              ) : (
                <Button
                  key={page}
                  variant={page === currentPage ? "default" : "outline"}
                  size="icon-sm"
                  aria-label={`صفحهٔ ${formatNumber(page)}`}
                  aria-current={page === currentPage ? "page" : undefined}
                  onClick={() => onPageChange(page)}
                >
                  {formatNumber(page)}
                </Button>
              ),
            )}
          </div>

          <span className="px-1 text-sm text-muted-foreground sm:hidden">
            {formatNumber(currentPage)} از {formatNumber(lastPage)}
          </span>

          <Button
            variant="outline"
            size="icon-sm"
            aria-label="صفحهٔ بعد"
            disabled={currentPage >= lastPage}
            onClick={() => onPageChange(currentPage + 1)}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
