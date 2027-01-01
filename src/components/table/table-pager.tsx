"use client";

import * as stylex from "@stylexjs/stylex";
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
import { fill } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  bar: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 640px)": "space-between",
    },
  },
  range: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  controls: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  rows: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  trigger: {
    minWidth: "4rem",
  },
  pager: {
    marginInline: 0,
    width: "auto",
    justifyContent: "flex-end",
  },
  disabled: {
    pointerEvents: "none",
    opacity: 0.5,
  },
  pageBtn: {
    height: "2.25rem",
  },
});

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
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.bar)}>
      <p {...sx("num", styles.range)}>
        {fill(dict.extra.ofTotal, { from, to, total })}
        {extra ? ` · ${extra}` : ""}
      </p>
      <div {...stylex.props(styles.controls)}>
        {onPageSize ? (
          <label {...stylex.props(styles.rows)}>
            {dict.extra.rows}
            <Select
              value={String(pageSize)}
              onValueChange={(value) => onPageSize(Number(value))}
            >
              <SelectTrigger size="sm" xstyle={styles.trigger}>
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
        <Pagination xstyle={styles.pager}>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                text={dict.common.previous}
                aria-disabled={!canPrevious}
                xstyle={!canPrevious ? styles.disabled : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  if (canPrevious) onPrevious();
                }}
              />
            </PaginationItem>
            <PaginationItem>
              <Button type="button" variant="outline" xstyle={styles.pageBtn} disabled>
                <span className="num">
                  {pageCount === 0 ? 0 : pageIndex + 1} / {pageCount}
                </span>
              </Button>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                text={dict.common.next}
                aria-disabled={!canNext}
                xstyle={!canNext ? styles.disabled : undefined}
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
