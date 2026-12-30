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
import { DeleteAnalysisButton } from "@/components/analysis/delete-analysis-button";
import { ScoreMeter } from "@/components/analysis/score-meter";
import { VerdictBadge } from "@/components/analysis/verdict-badge";
import { SortHeader } from "@/components/table/sort-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
            <div className="grid gap-1">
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
                  className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                >
                  Original posting
                </a>
              ) : null}
            </div>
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
            <VerdictBadge verdict={getValue()} />
          ),
        }),
        helper.display({
          id: "actions",
          header: " ",
          enableSorting: false,
          cell: ({ row }) => <DeleteAnalysisButton id={row.original.id} />,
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
