"use client";

import { useActionState, useEffect, useId, useMemo, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { ResumeRevisionDiffButton } from "@/components/resume/resume-revision-diff";
import { TablePager } from "@/components/table/table-pager";
import { toast } from "@/lib/toast";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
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
import {
  renameResumeAction,
  restoreResumeRevisionAction,
  setActiveResumeAction,
} from "@/server/actions/match";
import { SortHeader } from "@/components/table/sort-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SubmitButton } from "@/components/forms/submit-button";
import { formatWhen } from "@/lib/format-date";
import { localizeMessage } from "@/lib/i18n/messages";
import { currentDictionary, useI18n } from "@/lib/i18n/provider";
import type { ResumeRevision, StoredResume } from "@/lib/workspace";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import { styles } from "@/styles/components/resume/resume-library.stylex";

const initialState: FormActionState = {};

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
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
    basic: sortFn_basic,
  },
});

const resumeHelper = createColumnHelper<typeof features, StoredResume>();
const revisionHelper = createColumnHelper<typeof features, ResumeRevision>();

async function activateAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await setActiveResumeAction({
    resumeId: String(formData.get("resumeId") ?? ""),
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  const dict = currentDictionary();
  if (state.data?.ok) toast.success(dict.resume.usedNow);
  if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
  return state;
}

async function renameAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await renameResumeAction({
    resumeId: String(formData.get("resumeId") ?? ""),
    label: String(formData.get("label") ?? ""),
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  const dict = currentDictionary();
  if (state.data?.ok) toast.success(dict.resume.nameSaved);
  if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
  return state;
}

async function restoreAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await restoreResumeRevisionAction({
    revisionId: String(formData.get("revisionId") ?? ""),
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  const dict = currentDictionary();
  if (state.data?.ok) toast.success(dict.resume.restored);
  if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
  return state;
}

export function ResumeLibrary({
  resumes,
  activeId,
  revisions,
}: {
  resumes: StoredResume[];
  activeId: string;
  revisions: ResumeRevision[];
}) {
  const { dict, locale } = useI18n();
  const labelId = useId();
  const [query, setQuery] = useState("");
  const [debouncedQuery, searchDebouncer] = useDebouncedValue(
    query,
    { wait: 180 },
    (state) => ({ isPending: state.isPending }),
  );
  const resumeSearch: FilterFn<typeof features, StoredResume> = (row, _columnId, filterValue) => {
    const needle = String(filterValue ?? "")
      .trim()
      .toLowerCase();
    if (!needle) return true;
    return `${row.original.label} ${row.original.filename}`.toLowerCase().includes(needle);
  };
  const revisionSearch: FilterFn<typeof features, ResumeRevision> = (row, _columnId, filterValue) => {
    const needle = String(filterValue ?? "")
      .trim()
      .toLowerCase();
    if (!needle) return true;
    return `${row.original.note} ${row.original.source} ${row.original.filename}`
      .toLowerCase()
      .includes(needle);
  };
  const [, activate] = useActionState(guardFormAction(activateAction), initialState);
  const [, rename] = useActionState(guardFormAction(renameAction), initialState);
  const [, restore] = useActionState(guardFormAction(restoreAction), initialState);
  const previousRevision = useMemo(() => {
    const chronological = [...revisions].sort((left, right) =>
      left.createdAt.localeCompare(right.createdAt),
    );
    const map = new Map<string, ResumeRevision | null>();
    chronological.forEach((revision, index) => {
      map.set(revision.id, index === 0 ? null : chronological[index - 1] ?? null);
    });
    return map;
  }, [revisions]);

  const resumeColumns = useMemo(
    () =>
      resumeHelper.columns([
        resumeHelper.accessor("label", {
          header: dict.resume.version,
          cell: ({ row }) => (
            <div>
              <p {...stylex.props(styles.name)}>{row.original.label}</p>
              <p {...stylex.props(styles.filename)}>{row.original.filename}</p>
            </div>
          ),
        }),
        resumeHelper.accessor((row) => row.text.length, {
          id: "characters",
          header: dict.resume.characters,
          sortFn: "basic",
        }),
        resumeHelper.accessor("updatedAt", {
          header: dict.resume.updated,
          sortFn: "datetime",
          cell: ({ getValue }) => formatWhen(getValue(), locale),
        }),
        resumeHelper.display({
          id: "status",
          header: dict.extra.status,
          enableSorting: false,
          cell: ({ row }) =>
            row.original.id === activeId ? (
              <Badge>{dict.extra.inUse}</Badge>
            ) : (
              <Badge variant="outline">{dict.extra.savedBadge}</Badge>
            ),
        }),
        resumeHelper.display({
          id: "actions",
          header: " ",
          enableSorting: false,
          cell: ({ row }) =>
            row.original.id === activeId ? (
              <p {...stylex.props(styles.active)}>{dict.extra.active}</p>
            ) : (
              <form action={activate}>
                <input type="hidden" name="resumeId" value={row.original.id} />
                <SubmitButton
                  idle={dict.resume.useThis}
                  pendingLabel={dict.resume.switching}
                  variant="outline"
                  className={stylex.props(styles.tall).className}
                />
              </form>
            ),
        }),
      ]),
    [activate, activeId, dict, locale],
  );

  const revisionColumns = useMemo(
    () =>
      revisionHelper.columns([
        revisionHelper.accessor((row) => row.note || row.source, {
          id: "note",
          header: dict.extra.change,
        }),
        revisionHelper.accessor("createdAt", {
          header: dict.extra.when,
          sortFn: "datetime",
          cell: ({ getValue }) => formatWhen(getValue(), locale),
        }),
        revisionHelper.accessor((row) => row.text.length, {
          id: "characters",
          header: dict.resume.characters,
          sortFn: "basic",
        }),
        revisionHelper.display({
          id: "actions",
          header: " ",
          enableSorting: false,
          cell: ({ row }) => (
            <div {...stylex.props(styles.actions)}>
              <ResumeRevisionDiffButton
                revision={row.original}
                previous={previousRevision.get(row.original.id) ?? null}
              />
              <form action={restore}>
                <input type="hidden" name="revisionId" value={row.original.id} />
                <Button type="submit" variant="outline" xstyle={styles.tall}>
                  {dict.extra.restore}
                </Button>
              </form>
            </div>
          ),
        }),
      ]),
    [dict, locale, previousRevision, restore],
  );

  const resumeTable = useTable({
    features,
    columns: resumeColumns,
    data: resumes,
    getRowId: (row) => row.id,
    globalFilterFn: resumeSearch,
    initialState: {
      sorting: [{ id: "updatedAt", desc: true }],
      pagination: { pageIndex: 0, pageSize: 8 },
    },
  });

  const revisionTable = useTable({
    features,
    columns: revisionColumns,
    data: revisions,
    getRowId: (row) => row.id,
    globalFilterFn: revisionSearch,
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      pagination: { pageIndex: 0, pageSize: 8 },
    },
  });

  useEffect(() => {
    resumeTable.setGlobalFilter(debouncedQuery);
    revisionTable.setGlobalFilter(debouncedQuery);
  }, [debouncedQuery, resumeTable, revisionTable]);

  const searching = searchDebouncer.state.isPending || query !== debouncedQuery;
  const revisionCount = revisionTable.getFilteredRowModel().rows.length;

  return (
    <div {...stylex.props(styles.stack)}>
      <section {...stylex.props(styles.panel)}>
        <header {...stylex.props(styles.head)}>
          <h2 {...stylex.props(styles.title)}>{dict.extra.libraryTitle}</h2>
          <p {...stylex.props(styles.lead)}>
            {dict.extra.libraryCopy}
          </p>
        </header>
        <div {...stylex.props(styles.searchPad)}>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dict.extra.searchVersions}
            aria-label={dict.extra.searchVersionsAria}
            xstyle={styles.input}
          />
        </div>
        <div {...stylex.props(styles.tablePad, searching && styles.searching)}>
          <Table>
            <TableHeader>
              {resumeTable.getHeaderGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((header) => (
                    <SortHeader
                      key={header.id}
                      label={
                        header.isPlaceholder ? null : (
                          <resumeTable.FlexRender header={header} />
                        )
                      }
                      canSort={header.column.getCanSort()}
                      sorted={header.column.getIsSorted()}
                      onToggle={header.column.getToggleSortingHandler()}
                      align={header.column.id === "characters" ? "right" : "left"}
                    />
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {resumeTable.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cell.column.id === "characters" ? "num" : undefined}
                      xstyle={cell.column.id === "characters" ? styles.scoreCell : undefined}
                    >
                      <resumeTable.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <form action={rename} {...stylex.props(styles.rename)}>
          <input type="hidden" name="resumeId" value={activeId} />
          <div {...stylex.props(styles.field)}>
            <label htmlFor={labelId} {...stylex.props(styles.label)}>
              {dict.extra.nameThis}
            </label>
            <Input
              id={labelId}
              name="label"
              defaultValue={resumes.find((item) => item.id === activeId)?.label ?? dict.nav.resume}
              xstyle={styles.input}
            />
          </div>
          <div {...stylex.props(styles.end)}>
            <SubmitButton
              idle={dict.resume.saveName}
              pendingLabel={dict.resume.saving}
              className={stylex.props(styles.save).className}
            />
          </div>
        </form>
      </section>

      <section {...stylex.props(styles.panel)}>
        <header {...stylex.props(styles.head)}>
          <h2 {...stylex.props(styles.title)}>{dict.extra.historyTitle}</h2>
          <p {...stylex.props(styles.lead)}>
            {dict.extra.historyCopy}
          </p>
        </header>
        {revisions.length === 0 ? (
          <p {...stylex.props(styles.empty)}>{dict.extra.noEarlier}</p>
        ) : (
          <>
            <div {...stylex.props(styles.tablePad, searching && styles.searching)}>
              <Table>
                <TableHeader>
                  {revisionTable.getHeaderGroups().map((group) => (
                    <TableRow key={group.id}>
                      {group.headers.map((header) => (
                        <SortHeader
                          key={header.id}
                          label={
                            header.isPlaceholder ? null : (
                              <revisionTable.FlexRender header={header} />
                            )
                          }
                          canSort={header.column.getCanSort()}
                          sorted={header.column.getIsSorted()}
                          onToggle={header.column.getToggleSortingHandler()}
                          align={header.column.id === "characters" ? "right" : "left"}
                        />
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {revisionTable.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getAllCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={
                            cell.column.id === "characters" ? "num" : undefined
                          }
                          xstyle={cell.column.id === "characters" ? styles.scoreCell : undefined}
                        >
                          <revisionTable.FlexRender cell={cell} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {revisionTable.getPageCount() > 1 ? (
              <div {...stylex.props(styles.pager)}>
                <TablePager
                  from={
                    revisions.length === 0
                      ? 0
                      : revisionTable.state.pagination.pageIndex *
                          revisionTable.state.pagination.pageSize +
                        1
                  }
                  to={Math.min(
                    revisions.length,
                    (revisionTable.state.pagination.pageIndex + 1) *
                      revisionTable.state.pagination.pageSize,
                  )}
                  total={revisionCount}
                  pageIndex={revisionTable.state.pagination.pageIndex}
                  pageCount={revisionTable.getPageCount()}
                  pageSize={revisionTable.state.pagination.pageSize}
                  canPrevious={revisionTable.getCanPreviousPage()}
                  canNext={revisionTable.getCanNextPage()}
                  onPrevious={() => revisionTable.previousPage()}
                  onNext={() => revisionTable.nextPage()}
                />
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
