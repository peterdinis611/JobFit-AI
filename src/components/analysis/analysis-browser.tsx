"use client";

import Link from "next/link";
import { useEffect, useMemo, useOptimistic, useRef, useState } from "react";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { useHotkeys } from "@tanstack/react-hotkeys";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equals,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type FilterFn,
} from "@tanstack/react-table";
import { DeleteAnalysisButton } from "@/components/analysis/delete-analysis-button";
import { HotkeyLabel } from "@/components/app/hotkey-label";
import { SortHeader } from "@/components/table/sort-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  applicationStatusLabel,
  type ApplicationStatus,
} from "@/lib/application-status";
import { verdictLabel, type Verdict } from "@/lib/match/score";
import type { AnalysisSummary } from "@/lib/workspace";

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    equals: filterFn_equals,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
    basic: sortFn_basic,
  },
});

const helper = createColumnHelper<typeof features, AnalysisSummary>();

const verdictFilters = [
  { id: "all", label: "All", hotkey: "1" },
  { id: "fit", label: "Fits", hotkey: "2" },
  { id: "partial", label: "Partial", hotkey: "3" },
  { id: "miss", label: "Does not fit", hotkey: "4" },
] as const satisfies ReadonlyArray<{
  id: "all" | Verdict;
  label: string;
  hotkey: "1" | "2" | "3" | "4";
}>;

const statusFilters: Array<{ id: "all" | ApplicationStatus; label: string }> = [
  { id: "all", label: "Any status" },
  { id: "saved", label: "Saved" },
  { id: "applied", label: "Applied" },
  { id: "interview", label: "Interview" },
  { id: "rejected", label: "Rejected" },
];

const analysisSearch: FilterFn<typeof features, AnalysisSummary> = (
  row,
  _columnId,
  filterValue,
) => {
  const needle = String(filterValue ?? "")
    .trim()
    .toLowerCase();
  if (!needle) return true;
  const item = row.original;
  return `${item.jobTitle} ${item.company} ${item.headline} ${applicationStatusLabel(item.status)} ${verdictLabel(item.verdict)}`
    .toLowerCase()
    .includes(needle);
};

function formatWhen(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AnalysisBrowser({ items }: { items: AnalysisSummary[] }) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<"all" | Verdict>("all");
  const [status, setStatus] = useState<"all" | ApplicationStatus>("all");
  const [debouncedQuery, searchDebouncer] = useDebouncedValue(
    query,
    { wait: 220 },
    (state) => ({ isPending: state.isPending }),
  );
  const [optimisticItems, removeOptimistic] = useOptimistic(
    items,
    (current, id: string) => current.filter((item) => item.id !== id),
  );

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("jobTitle", {
          header: "Opening",
          cell: ({ row }) => (
            <Link
              href={`/analyses/${row.original.id}`}
              prefetch={true}
              className="underline-offset-4 hover:underline"
            >
              {row.original.jobTitle || "Job opening"}
            </Link>
          ),
        }),
        helper.accessor("company", {
          header: "Company",
          cell: ({ getValue }) => getValue() || "—",
        }),
        helper.accessor("score", {
          header: "Score",
          sortFn: "basic",
        }),
        helper.accessor("verdict", {
          header: "Verdict",
          filterFn: "equals",
          cell: ({ getValue }) => (
            <Badge variant="secondary">{verdictLabel(getValue())}</Badge>
          ),
        }),
        helper.accessor("status", {
          header: "Status",
          filterFn: "equals",
          cell: ({ getValue }) => applicationStatusLabel(getValue()),
        }),
        helper.accessor("createdAt", {
          header: "When",
          sortFn: "datetime",
          cell: ({ getValue }) => formatWhen(getValue()),
        }),
        helper.display({
          id: "actions",
          header: " ",
          enableSorting: false,
          cell: ({ row }) => (
            <DeleteAnalysisButton
              id={row.original.id}
              onDeleted={() => removeOptimistic(row.original.id)}
            />
          ),
        }),
      ]),
    [removeOptimistic],
  );

  const table = useTable({
    features,
    columns,
    data: optimisticItems,
    getRowId: (row) => row.id,
    globalFilterFn: analysisSearch,
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      pagination: { pageIndex: 0, pageSize: 10 },
    },
  });

  useEffect(() => {
    table.setGlobalFilter(debouncedQuery);
  }, [debouncedQuery, table]);

  useEffect(() => {
    const column = table.getColumn("verdict");
    if (!column) return;
    column.setFilterValue(verdict === "all" ? undefined : verdict);
  }, [table, verdict]);

  useEffect(() => {
    const column = table.getColumn("status");
    if (!column) return;
    column.setFilterValue(status === "all" ? undefined : status);
  }, [status, table]);

  useHotkeys([
    {
      hotkey: "/",
      callback: () => searchRef.current?.focus(),
    },
    {
      hotkey: "Mod+K",
      callback: () => searchRef.current?.focus(),
    },
    {
      hotkey: "Escape",
      callback: () => {
        setQuery("");
        setVerdict("all");
        setStatus("all");
        searchRef.current?.blur();
      },
    },
    {
      hotkey: "1",
      callback: () => setVerdict("all"),
    },
    {
      hotkey: "2",
      callback: () => setVerdict("fit"),
    },
    {
      hotkey: "3",
      callback: () => setVerdict("partial"),
    },
    {
      hotkey: "4",
      callback: () => setVerdict("miss"),
    },
    {
      hotkey: "[",
      callback: () => table.previousPage(),
    },
    {
      hotkey: "]",
      callback: () => table.nextPage(),
    },
  ]);

  const rows = table.getRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const pageIndex = table.state.pagination.pageIndex;
  const pageSize = table.state.pagination.pageSize;
  const from = filteredCount === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min(filteredCount, (pageIndex + 1) * pageSize);
  const searching = searchDebouncer.state.isPending || query !== debouncedQuery;

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-5 py-10 text-center">
        <p className="font-medium">No openings checked yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Save a resume and paste the first job opening. The score and verdict stay here.
        </p>
        <Button asChild className="mt-5 h-10">
          <Link href="/dashboard" prefetch={true}>
            Check an opening
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3">
          <div className="relative max-w-md">
            <Input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search role, company, or headline"
              className="h-11 bg-card pr-16 dark:bg-input/30"
              aria-label="Search analyses"
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
              <HotkeyLabel hotkey="Mod+K" />
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {verdictFilters.map((filter) => (
              <Button
                key={filter.id}
                type="button"
                variant={verdict === filter.id ? "default" : "outline"}
                className="h-10"
                onClick={() => setVerdict(filter.id)}
              >
                {filter.label}
                <HotkeyLabel hotkey={filter.hotkey} />
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((filter) => (
            <Button
              key={filter.id}
              type="button"
              variant={status === filter.id ? "secondary" : "ghost"}
              className="h-9"
              onClick={() => setStatus(filter.id)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyTitle>Nothing matches</EmptyTitle>
            <EmptyDescription>Try another search, verdict, or status.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className={searching ? "opacity-70" : undefined}>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((header) => (
                    <SortHeader
                      key={header.id}
                      label={
                        header.isPlaceholder ? null : (
                          <table.FlexRender header={header} />
                        )
                      }
                      canSort={header.column.getCanSort()}
                      sorted={header.column.getIsSorted()}
                      onToggle={header.column.getToggleSortingHandler()}
                      align={header.column.id === "score" ? "right" : "left"}
                    />
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="transition-colors hover:bg-muted/40">
                  {row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={
                        cell.column.id === "score" ? "num text-right" : undefined
                      }
                    >
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="num text-sm text-muted-foreground">
          {from}–{to} of {filteredCount}
          {filteredCount !== items.length ? ` · ${items.length} saved` : ""}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Rows
            <select
              className="h-9 rounded-xl border border-input bg-card px-2 text-sm dark:bg-input/30"
              value={pageSize}
              onChange={(event) => table.setPageSize(Number(event.target.value))}
            >
              {[10, 25, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            className="h-9"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </Button>
          <p className="num text-sm text-muted-foreground">
            {table.getPageCount() === 0 ? 0 : pageIndex + 1} / {table.getPageCount()}
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-9"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
