"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatNumber } from "@/lib/format";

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
  if (lastPage <= 1) {
    return <div className="text-sm text-muted-foreground">{formatNumber(total)} مورد</div>;
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="text-sm text-muted-foreground">{formatNumber(total)} مورد</div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
          قبلی
        </Button>
        <span className="text-sm text-muted-foreground">
          {formatNumber(currentPage)} از {formatNumber(lastPage)}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          بعدی
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
