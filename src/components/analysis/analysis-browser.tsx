"use client";

import Link from "next/link";
import { useEffect, useMemo, useOptimistic, useRef, useState } from "react";
import * as stylex from "@stylexjs/stylex";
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
import { type ApplicationStatus } from "@/lib/application-status";
import { type Verdict } from "@/lib/match/score";
import { formatWhen } from "@/lib/format-date";
import { fill } from "@/lib/i18n/config";
import { statusCopy, verdictCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { AnalysisSummary } from "@/lib/workspace";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  empty: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "2.5rem",
    textAlign: "center",
  },
  emptyTitle: {
    fontWeight: 500,
  },
  emptyCopy: {
    marginInline: "auto",
    marginTop: "0.5rem",
    maxWidth: "28rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  emptyCta: {
    marginTop: "1.25rem",
    height: "2.5rem",
  },
  stack: {
    display: "grid",
    gap: "1rem",
  },
  filters: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  searchWrap: {
    position: "relative",
    maxWidth: "28rem",
  },
  search: {
    height: "2.75rem",
    backgroundColor: color.card,
    paddingRight: "4rem",
  },
  hotkey: {
    pointerEvents: "none",
    position: "absolute",
    top: "50%",
    right: "0.75rem",
    transform: "translateY(-50%)",
  },
  wrap: {
    flexWrap: "wrap",
  },
  verdictItem: {
    height: "2.5rem",
    gap: "0.5rem",
    paddingInline: "0.75rem",
  },
  statusItem: {
    paddingInline: "0.75rem",
  },
  picked: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    paddingInline: "1rem",
    paddingBlock: "0.75rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 640px)": "space-between",
    },
  },
  pickedCopy: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  pickedActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  tall: {
    height: "2.5rem",
  },
  missBorder: {
    borderWidth: 1,
    borderStyle: "dashed",
  },
  searching: {
    opacity: 0.7,
  },
  rowHover: {
    transitionProperty: "color, background-color, border-color",
    backgroundColor: {
      default: "transparent",
      ":hover": "color-mix(in srgb, var(--muted) 40%, transparent)",
    },
  },
  scoreCell: {
    textAlign: "right",
  },
  titleLink: {
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  posting: {
    marginTop: "0.25rem",
    display: "block",
    fontSize: "0.75rem",
    color: color.mutedForeground,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  hoverCard: {
    width: "18rem",
  },
  hoverTitle: {
    fontWeight: 500,
  },
  hoverMeta: {
    marginTop: "0.25rem",
    color: color.mutedForeground,
  },
  hoverHeadline: {
    marginTop: "0.5rem",
  },
  hoverLink: {
    marginTop: "0.5rem",
    display: "inline-block",
    fontSize: "0.875rem",
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
});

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

export function AnalysisBrowser({ items }: { items: AnalysisSummary[] }) {
  const { dict, locale } = useI18n();
  const verdictFilters = [
    { id: "all" as const, label: dict.analyses.all, hotkey: "1" as const },
    { id: "fit" as const, label: dict.verdicts.fit, hotkey: "2" as const },
    { id: "partial" as const, label: dict.analyses.partial, hotkey: "3" as const },
    { id: "miss" as const, label: dict.verdicts.miss, hotkey: "4" as const },
  ];
  const statusFilters: Array<{ id: "all" | ApplicationStatus; label: string }> = [
    { id: "all", label: dict.analyses.anyStatus },
    { id: "saved", label: dict.statuses.saved },
    { id: "applied", label: dict.statuses.applied },
    { id: "interview", label: dict.statuses.interview },
    { id: "rejected", label: dict.statuses.rejected },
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
    return `${item.jobTitle} ${item.company} ${item.headline} ${statusCopy(dict, item.status)} ${verdictCopy(dict, item.verdict)}`
      .toLowerCase()
      .includes(needle);
  };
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
          header: dict.analyses.compare,
          enableSorting: false,
          cell: ({ row }) => (
            <Checkbox
              checked={picked.includes(row.original.id)}
              onCheckedChange={() => togglePicked(row.original.id)}
              aria-label={fill(dict.extra.selectCompare, {
                name: row.original.jobTitle || dict.analyses.opening,
              })}
            />
          ),
        }),
        helper.accessor("jobTitle", {
          header: dict.analyses.opening,
          cell: ({ row }) => (
            <HoverCard>
              <HoverCardTrigger asChild>
                <div>
                  <Link
                    href={`/analyses/${row.original.id}`}
                    prefetch={true}
                    {...stylex.props(styles.titleLink)}
                  >
                    {row.original.jobTitle || dict.analyses.jobOpening}
                  </Link>
                  {row.original.jobUrl ? (
                    <a
                      href={row.original.jobUrl}
                      target="_blank"
                      rel="noreferrer"
                      {...stylex.props(styles.posting)}
                    >
                      {dict.extra.originalPosting}
                    </a>
                  ) : null}
                </div>
              </HoverCardTrigger>
              <HoverCardContent align="start" xstyle={styles.hoverCard}>
                <p {...stylex.props(styles.hoverTitle)}>{row.original.jobTitle || dict.analyses.jobOpening}</p>
                <p {...stylex.props(styles.hoverMeta)}>
                  {row.original.company || dict.analyses.opening} · {row.original.score} ·{" "}
                  {verdictCopy(dict, row.original.verdict)}
                </p>
                <p {...stylex.props(styles.hoverHeadline)}>{row.original.headline || dict.analyses.noHeadline}</p>
                {row.original.jobUrl ? (
                  <a
                    href={row.original.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    {...stylex.props(styles.hoverLink)}
                  >
                    {dict.extra.openOriginal}
                  </a>
                ) : null}
              </HoverCardContent>
            </HoverCard>
          ),
        }),
        helper.accessor("company", {
          header: dict.analyses.company,
          cell: ({ getValue }) => getValue() || dict.common.empty,
        }),
        helper.accessor("score", {
          header: dict.extra.score,
          sortFn: "basic",
          cell: ({ row }) => <ScoreMeter score={row.original.score} />,
        }),
        helper.accessor("verdict", {
          header: dict.analyses.verdict,
          filterFn: "equals",
          cell: ({ getValue }) => (
            <VerdictBadge verdict={getValue()} />
          ),
        }),
        helper.accessor("status", {
          header: dict.extra.status,
          filterFn: "equals",
          cell: ({ getValue }) => statusCopy(dict, getValue()),
        }),
        helper.accessor("createdAt", {
          header: dict.extra.when,
          sortFn: "datetime",
          cell: ({ getValue }) => formatWhen(getValue(), locale),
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
    [dict, locale, picked, removeOptimistic],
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
    query.trim() ? fill(dict.extra.searchFilter, { query: query.trim() }) : "",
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
        {...stylex.props(styles.empty)}
        data-tour="analyses-main"
      >
        <p {...stylex.props(styles.emptyTitle)}>{dict.extra.noOpenings}</p>
        <p {...stylex.props(styles.emptyCopy)}>
          {dict.extra.noOpeningsCopy}
        </p>
        <Button asChild xstyle={styles.emptyCta}>
          <Link href="/dashboard" prefetch={true}>
            {dict.nav.dashboardTitle}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div {...stylex.props(styles.stack)} data-tour="analyses-main">
      <div {...stylex.props(styles.filters)}>
        <div {...stylex.props(styles.filters)} data-tour="analyses-filters">
          <div {...stylex.props(styles.searchWrap)} data-tour="analyses-search">
            <Input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={dict.analyses.search}
              xstyle={styles.search}
              aria-label={dict.analyses.searchAria}
            />
            <span {...stylex.props(styles.hotkey)}>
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
            xstyle={styles.wrap}
          >
            {verdictFilters.map((filter) => (
              <ToggleGroupItem key={filter.id} value={filter.id} xstyle={styles.verdictItem}>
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
          xstyle={styles.wrap}
        >
          {statusFilters.map((filter) => (
            <ToggleGroupItem key={filter.id} value={filter.id} xstyle={styles.statusItem}>
              {filter.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {picked.length > 0 ? (
        <div {...stylex.props(styles.picked)}>
          <p {...stylex.props(styles.pickedCopy)}>
            {picked.length === 1 ? dict.analyses.pickMore : dict.analyses.twoSelected}
          </p>
          <div {...stylex.props(styles.pickedActions)}>
            <Button type="button" variant="outline" xstyle={styles.tall} onClick={() => setPicked([])}>
              {dict.extra.clear}
            </Button>
            {picked.length === 2 ? (
              <Button asChild xstyle={styles.tall}>
                <Link
                  href={`/analyses/compare?left=${picked[0]}&right=${picked[1]}`}
                  prefetch={true}
                >
                  {dict.extra.compareSelected}
                </Link>
              </Button>
            ) : (
              <Button type="button" xstyle={styles.tall} disabled>
                {dict.extra.compareSelected}
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <Empty className="miss-empty miss-card" xstyle={styles.missBorder}>
          <span className="miss-scan" aria-hidden />
          <div className="miss-mark miss-rise" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <EmptyHeader>
            <EmptyTitle className="miss-rise miss-rise-2">{dict.extra.nothingMatches}</EmptyTitle>
            <EmptyDescription className="miss-rise miss-rise-3">
              {activeFilters.length
                ? fill(dict.extra.activeFilters, { filters: activeFilters.join(" · ") })
                : dict.analyses.noMatch}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="miss-rise miss-rise-4">
            <Button type="button" variant="outline" xstyle={styles.tall} onClick={clearFilters}>
              {dict.extra.clearFilters}
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div {...stylex.props(searching && styles.searching)}>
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
                <TableRow key={row.id} xstyle={styles.rowHover}>
                  {row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cell.column.id === "score" ? "num" : undefined}
                      xstyle={cell.column.id === "score" ? styles.scoreCell : undefined}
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
        extra={filteredCount !== items.length ? fill(dict.extra.savedCount, { count: items.length }) : undefined}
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
