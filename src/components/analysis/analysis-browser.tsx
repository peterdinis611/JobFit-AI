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
import { ScoreMeter } from "@/components/analysis/score-meter";
import { VerdictBadge } from "@/components/analysis/verdict-badge";
import { HotkeyLabel } from "@/components/app/hotkey-label";
import { SortHeader } from "@/components/table/sort-header";
import { TablePager } from "@/components/table/table-pager";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
import { formatWhen } from "@/lib/format-date";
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

export function AnalysisBrowser({ items }: { items: AnalysisSummary[] }) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<"all" | Verdict>("all");
  const [status, setStatus] = useState<"all" | ApplicationStatus>("all");
  const [picked, setPicked] = useState<string[]>([]);

  function togglePicked(id: string) {
    setPicked((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length < 2) return [...current, id];
      return [current[1]!, id];
    });
  }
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
        helper.display({
          id: "compare",
          header: "Compare",
          enableSorting: false,
          cell: ({ row }) => (
            <Checkbox
              checked={picked.includes(row.original.id)}
              onCheckedChange={() => togglePicked(row.original.id)}
              aria-label={`Select ${row.original.jobTitle || "opening"} for comparison`}
            />
          ),
        }),
        helper.accessor("jobTitle", {
          header: "Opening",
          cell: ({ row }) => (
            <HoverCard>
              <HoverCardTrigger asChild>
                <div>
                  <Link
                    href={`/analyses/${row.original.id}`}
                    prefetch={true}
                    className="underline-offset-4 hover:underline"
                  >
                    {row.original.jobTitle || "Job opening"}
                  </Link>
                  {row.original.jobUrl ? (
                    <a
                      href={row.original.jobUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block text-xs text-muted-foreground underline-offset-4 hover:underline"
                    >
                      Original posting
                    </a>
                  ) : null}
                </div>
              </HoverCardTrigger>
              <HoverCardContent align="start" className="w-72">
                <p className="font-medium">{row.original.jobTitle || "Job opening"}</p>
                <p className="mt-1 text-muted-foreground">
                  {row.original.company || "Opening"} · {row.original.score} ·{" "}
                  {verdictLabel(row.original.verdict)}
                </p>
                <p className="mt-2">{row.original.headline || "No headline saved."}</p>
                {row.original.jobUrl ? (
                  <a
                    href={row.original.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-sm underline underline-offset-4"
                  >
                    Open original posting
                  </a>
                ) : null}
              </HoverCardContent>
            </HoverCard>
          ),
        }),
        helper.accessor("company", {
          header: "Company",
          cell: ({ getValue }) => getValue() || "—",
        }),
        helper.accessor("score", {
          header: "Score",
          sortFn: "basic",
          cell: ({ row }) => <ScoreMeter score={row.original.score} />,
        }),
        helper.accessor("verdict", {
          header: "Verdict",
          filterFn: "equals",
          cell: ({ getValue }) => (
            <VerdictBadge verdict={getValue()} />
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
    [picked, removeOptimistic],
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
  const activeFilters = [
    query.trim() ? `search “${query.trim()}”` : "",
    verdict !== "all" ? verdictFilters.find((filter) => filter.id === verdict)?.label ?? verdict : "",
    status !== "all" ? statusFilters.find((filter) => filter.id === status)?.label ?? status : "",
  ].filter(Boolean);

  function clearFilters() {
    setQuery("");
    setVerdict("all");
    setStatus("all");
  }

  if (items.length === 0) {
    return (
      <div
        className="rounded-2xl border border-dashed border-border px-5 py-10 text-center"
        data-tour="analyses-main"
      >
        <p className="font-medium">No openings checked yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Save a resume PDF and check the first job opening. Scores and diffs stay here.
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
    <div className="grid gap-4" data-tour="analyses-main">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3" data-tour="analyses-filters">
          <div className="relative max-w-md" data-tour="analyses-search">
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
          <ToggleGroup
            type="single"
            value={verdict}
            onValueChange={(value) => {
              if (value) setVerdict(value as typeof verdict);
            }}
            variant="outline"
            className="flex-wrap"
          >
            {verdictFilters.map((filter) => (
              <ToggleGroupItem key={filter.id} value={filter.id} className="h-10 gap-2 px-3">
                {filter.label}
                <HotkeyLabel hotkey={filter.hotkey} />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <Separator />
        <ToggleGroup
          type="single"
          value={status}
          onValueChange={(value) => {
            if (value) setStatus(value as typeof status);
          }}
          variant="outline"
          size="sm"
          className="flex-wrap"
        >
          {statusFilters.map((filter) => (
            <ToggleGroupItem key={filter.id} value={filter.id} className="px-3">
              {filter.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {picked.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {picked.length === 1
              ? "Pick one more opening to compare."
              : "Two openings selected."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-10" onClick={() => setPicked([])}>
              Clear
            </Button>
            {picked.length === 2 ? (
              <Button asChild className="h-10">
                <Link
                  href={`/analyses/compare?left=${picked[0]}&right=${picked[1]}`}
                  prefetch={true}
                >
                  Compare selected
                </Link>
              </Button>
            ) : (
              <Button type="button" className="h-10" disabled>
                Compare selected
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <Empty className="miss-empty miss-card border border-dashed">
          <span className="miss-scan" aria-hidden />
          <div className="miss-mark miss-rise" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <EmptyHeader>
            <EmptyTitle className="miss-rise miss-rise-2">Nothing matches</EmptyTitle>
            <EmptyDescription className="miss-rise miss-rise-3">
              {activeFilters.length
                ? `Active filters: ${activeFilters.join(" · ")}.`
                : "Try another search, verdict, or status."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="miss-rise miss-rise-4">
            <Button type="button" variant="outline" className="h-10" onClick={clearFilters}>
              Clear filters
            </Button>
          </EmptyContent>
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

      <TablePager
        from={from}
        to={to}
        total={filteredCount}
        extra={filteredCount !== items.length ? `${items.length} saved` : undefined}
        pageIndex={pageIndex}
        pageCount={table.getPageCount()}
        pageSize={pageSize}
        canPrevious={table.getCanPreviousPage()}
        canNext={table.getCanNextPage()}
        onPrevious={() => table.previousPage()}
        onNext={() => table.nextPage()}
        onPageSize={(size) => table.setPageSize(size)}
      />
    </div>
  );
}
