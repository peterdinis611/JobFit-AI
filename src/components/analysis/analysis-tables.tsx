"use client";

import { useMemo } from "react";
import * as stylex from "@stylexjs/stylex";
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ApplyFixButton } from "@/components/analysis/apply-fix-button";
import { SortHeader } from "@/components/table/sort-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useI18n } from "@/lib/i18n/provider";
import type { MatchResult } from "@/lib/match/score";
import { styles } from "@/styles/components/analysis/analysis-tables.stylex";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    basic: sortFn_basic,
  },
});

type GapRow = MatchResult["gaps"][number];
type FixRow = { id: string; index: number; fix: string };

const gapHelper = createColumnHelper<typeof features, GapRow>();
const fixHelper = createColumnHelper<typeof features, FixRow>();

export function GapTable({ gaps }: { gaps: MatchResult["gaps"] }) {
  const { dict } = useI18n();
  const columns = useMemo(
    () =>
      gapHelper.columns([
        gapHelper.accessor("skill", {
          header: dict.extra.gapSkill,
          cell: ({ getValue }) => <strong {...stylex.props(styles.skill)}>{getValue()}</strong>,
        }),
        gapHelper.accessor("why", {
          header: dict.extra.whyGap,
          cell: ({ getValue }) => <span {...stylex.props(styles.muted)}>{getValue()}</span>,
        }),
        gapHelper.accessor("howToClose", {
          header: dict.extra.howToClose,
        }),
      ]),
    [dict],
  );
  const table = useTable({
    features,
    columns,
    data: gaps,
    getRowId: (row) => row.skill,
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => (
              <SortHeader
                key={header.id}
                label={header.isPlaceholder ? null : <table.FlexRender header={header} />}
                canSort={header.column.getCanSort()}
                sorted={header.column.getIsSorted()}
                onToggle={header.column.getToggleSortingHandler()}
              />
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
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
  );
}

export function FixTable({
  fixes,
  analysisId,
}: {
  fixes: string[];
  analysisId?: string;
}) {
  const { dict } = useI18n();
  const data = useMemo(
    () => fixes.map((fix, index) => ({ id: `${index}-${fix}`, index: index + 1, fix })),
    [fixes],
  );
  const columns = useMemo(
    () =>
      fixHelper.columns([
        fixHelper.accessor("index", {
          header: "#",
          sortFn: "basic",
        }),
        fixHelper.accessor("fix", {
          header: dict.extra.resumeFixes,
        }),
        fixHelper.display({
          id: "actions",
          header: " ",
          enableSorting: false,
          cell: ({ row }) =>
            analysisId ? <ApplyFixButton analysisId={analysisId} fix={row.original.fix} /> : null,
        }),
      ]),
    [analysisId, dict],
  );
  const table = useTable({
    features,
    columns,
    data,
    getRowId: (row) => row.id,
    initialState: {
      sorting: [{ id: "index", desc: false }],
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
                label={header.isPlaceholder ? null : <table.FlexRender header={header} />}
                canSort={header.column.getCanSort()}
                sorted={header.column.getIsSorted()}
                onToggle={header.column.getToggleSortingHandler()}
                align={header.column.id === "index" ? "right" : "left"}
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
                className={cell.column.id === "index" ? "num" : undefined}
                xstyle={cell.column.id === "actions" ? styles.action : styles.wrap}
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
