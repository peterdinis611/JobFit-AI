"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ScoreMeter } from "@/components/analysis/score-meter";
import { SortHeader } from "@/components/table/sort-header";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { verdictLabel } from "@/lib/match/score";
import type { AnalysisSummary } from "@/lib/workspace";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
    basic: sortFn_basic,
  },
});

const helper = createColumnHelper<typeof features, AnalysisSummary>();

export function RecentAnalysesTable({ items }: { items: AnalysisSummary[] }) {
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
          cell: ({ row }) => <ScoreMeter score={row.original.score} />,
        }),
        helper.accessor("verdict", {
          header: "Verdict",
          cell: ({ getValue }) => (
            <Badge variant="secondary">{verdictLabel(getValue())}</Badge>
          ),
        }),
      ]),
    [],
  );

  const table = useTable({
    features,
    columns,
    data: items,
    getRowId: (row) => row.id,
    initialState: {
      sorting: [{ id: "score", desc: true }],
    },
  });

  return (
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
                align={header.column.id === "score" ? "right" : "left"}
              />
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getAllCells().map((cell) => (
              <TableCell
                key={cell.id}
                className={cell.column.id === "score" ? "num text-right" : undefined}
              >
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
