"use client";

import { useEffect, useMemo, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { useDebouncedValue } from "@tanstack/react-pacer";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type FilterFn,
} from "@tanstack/react-table";
import { SortHeader } from "@/components/table/sort-header";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { weekLabel } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { WeekItem } from "@/lib/week-queue";
import { styles } from "@/styles/components/pipeline/pipeline.stylex";

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
  },
});

const helper = createColumnHelper<typeof features, WeekItem>();

export function WeekQueueList({ items }: { items: WeekItem[] }) {
  const { dict } = useI18n();
  const [query, setQuery] = useState("");
  const [debouncedQuery, searchDebouncer] = useDebouncedValue(
    query,
    { wait: 180 },
    (state) => ({ isPending: state.isPending }),
  );
  const weekSearch: FilterFn<typeof features, WeekItem> = (row, _columnId, filterValue) => {
    const needle = String(filterValue ?? "")
      .trim()
      .toLowerCase();
    if (!needle) return true;
    const item = row.original;
    return `${weekLabel(dict, item)} ${item.jobTitle} ${item.company}`
      .toLowerCase()
      .includes(needle);
  };
  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor((row) => weekLabel(dict, row), {
          id: "reason",
          header: dict.extra.status,
          cell: ({ row }) => {
            const urgent = row.original.reason === "overdue" || row.original.reason === "deadline";
            return (
              <span {...stylex.props(styles.weekLabel, urgent && styles.weekLabelUrgent)}>
                {weekLabel(dict, row.original)}
              </span>
            );
          },
        }),
        helper.accessor("jobTitle", {
          header: dict.analyses.opening,
          cell: ({ row }) => (
            <Link href={`/analyses/${row.original.id}`} prefetch={true} {...stylex.props(styles.weekLink)}>
              {row.original.jobTitle || dict.pipeline.opening}
              {row.original.company ? ` · ${row.original.company}` : ""}
            </Link>
          ),
        }),
        helper.accessor("dueAt", {
          header: dict.extra.when,
          sortFn: "datetime",
          cell: ({ getValue }) => (
            <time dateTime={getValue()} {...stylex.props(styles.weekTime)}>
              {getValue().slice(0, 10)}
            </time>
          ),
        }),
      ]),
    [dict],
  );
  const table = useTable({
    features,
    columns,
    data: items,
    getRowId: (row) => `${row.id}-${row.reason}-${row.dueAt}`,
    globalFilterFn: weekSearch,
    initialState: {
      sorting: [{ id: "dueAt", desc: false }],
    },
  });

  useEffect(() => {
    table.setGlobalFilter(debouncedQuery);
  }, [debouncedQuery, table]);

  if (!items.length) {
    return (
      <div {...stylex.props(styles.weekEmpty)}>
        <p>{dict.pipeline.empty}</p>
        <small>{dict.pipeline.emptyDetail}</small>
      </div>
    );
  }

  const rows = table.getRowModel().rows;
  const searching = searchDebouncer.state.isPending || query !== debouncedQuery;

  return (
    <div {...stylex.props(styles.weekTable)}>
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={dict.extra.searchWeek}
        aria-label={dict.extra.searchWeekAria}
        xstyle={styles.weekSearch}
      />
      {rows.length === 0 ? (
        <p {...stylex.props(styles.weekEmpty)}>{dict.extra.noTerms}</p>
      ) : (
        <div {...stylex.props(searching && styles.weekSearching)}>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((header) => (
                    <SortHeader
                      key={header.id}
                      label={
                        header.isPlaceholder ? null : <table.FlexRender header={header} />
                      }
                      canSort={header.column.getCanSort()}
                      sorted={header.column.getIsSorted()}
                      onToggle={header.column.getToggleSortingHandler()}
                    />
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
