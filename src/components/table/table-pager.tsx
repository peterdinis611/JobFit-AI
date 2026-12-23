"use client";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export function TablePager({
  from,
  to,
  total,
  extra,
  pageIndex,
  pageCount,
  pageSize,
  pageSizes = [10, 25, 50],
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  onPageSize,
}: {
  from: number;
  to: number;
  total: number;
  extra?: string;
  pageIndex: number;
  pageCount: number;
  pageSize: number;
  pageSizes?: number[];
  canPrevious: boolean;
  canNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onPageSize?: (size: number) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="num text-sm text-muted-foreground">
        {from}–{to} of {total}
        {extra ? ` · ${extra}` : ""}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {onPageSize ? (
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Rows
            <Select
              value={String(pageSize)}
              onValueChange={(value) => onPageSize(Number(value))}
            >
              <SelectTrigger size="sm" className="min-w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizes.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        ) : null}
        <Pagination className="mx-0 w-auto justify-end">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                text="Previous"
                aria-disabled={!canPrevious}
                className={!canPrevious ? "pointer-events-none opacity-50" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  if (canPrevious) onPrevious();
                }}
              />
            </PaginationItem>
            <PaginationItem>
              <Button type="button" variant="outline" className="h-9" disabled>
                <span className="num">
                  {pageCount === 0 ? 0 : pageIndex + 1} / {pageCount}
                </span>
              </Button>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                text="Next"
                aria-disabled={!canNext}
                className={!canNext ? "pointer-events-none opacity-50" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  if (canNext) onNext();
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
