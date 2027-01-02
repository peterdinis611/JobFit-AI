"use client";

import { useEffect, useMemo, useState } from "react";
import * as stylex from "@stylexjs/stylex";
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
  sortFn_text,
  tableFeatures,
  useTable,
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
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/table/term-table.stylex";

type TermRow = {
  id: string;
  term: string;
};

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
  },
});

const helper = createColumnHelper<typeof features, TermRow>();

export function TermTable({
  items,
  empty,
  caption,
  tone,
}: {
  items: string[];
  empty: string;
  caption: string;
  tone?: "present" | "missing";
}) {
  const { dict } = useI18n();
  const [query, setQuery] = useState("");
  const [debouncedQuery, searchDebouncer] = useDebouncedValue(
    query,
    { wait: 180 },
    (state) => ({ isPending: state.isPending }),
  );
  const data = useMemo(
    () => items.map((term, index) => ({ id: `${index}-${term}`, term })),
    [items],
  );
  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("term", {
          header: caption,
          cell: ({ getValue }) => (
            <span
              {...stylex.props(
                styles.term,
                tone === "present" && styles.present,
                tone === "missing" && styles.missing,
              )}
            >
              {getValue()}
            </span>
          ),
        }),
      ]),
    [caption, tone],
  );
  const table = useTable({
    features,
    columns,
    data,
    getRowId: (row) => row.id,
    initialState: {
      sorting: [{ id: "term", desc: false }],
    },
  });

  useEffect(() => {
    table.setGlobalFilter(debouncedQuery);
  }, [debouncedQuery, table]);

  const rows = table.getRowModel().rows;
  const searching = searchDebouncer.state.isPending || query !== debouncedQuery;

  if (items.length === 0) {
    return <p {...stylex.props(styles.empty)}>{empty}</p>;
  }

  return (
    <div {...stylex.props(styles.stack)}>
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={dict.extra.searchTerms}
        aria-label={dict.extra.searchTermsAria}
        xstyle={styles.search}
      />
      {rows.length === 0 ? (
        <p {...stylex.props(styles.empty)}>{dict.extra.noTerms}</p>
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
                    <TableCell key={cell.id} xstyle={styles.wrap}>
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
