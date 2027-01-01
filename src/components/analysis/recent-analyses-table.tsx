"use client";

import Link from "next/link";
import { useMemo } from "react";
import * as stylex from "@stylexjs/stylex";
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
import { useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  opening: {
    display: "grid",
    gap: "0.25rem",
  },
  link: {
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  posting: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  scoreCell: {
    textAlign: "right",
  },
});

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
  const { dict } = useI18n();
  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("jobTitle", {
          header: dict.analyses.opening,
          cell: ({ row }) => (
            <div {...stylex.props(styles.opening)}>
              <Link
                href={`/analyses/${row.original.id}`}
                prefetch={true}
                {...stylex.props(styles.link)}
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
    [dict],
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
  );
}
