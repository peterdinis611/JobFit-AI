"use client";

import { useActionState, useId, useMemo } from "react";
import { ResumeRevisionDiffButton } from "@/components/resume/resume-revision-diff";
import { TablePager } from "@/components/table/table-pager";
import { toast } from "sonner";
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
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
import type { ResumeRevision, StoredResume } from "@/lib/workspace";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";

const initialState: FormActionState = {};

const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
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
  if (state.data?.ok) toast.success("This resume is now used for comparisons.");
  if (state.serverError) toast.error(state.serverError);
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
  if (state.data?.ok) toast.success("Resume name saved.");
  if (state.serverError) toast.error(state.serverError);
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
  if (state.data?.ok) toast.success("Earlier resume text restored.");
  if (state.serverError) toast.error(state.serverError);
  return state;
}

function formatWhen(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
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
  const labelId = useId();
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
          header: "Version",
          cell: ({ row }) => (
            <div>
              <p className="font-medium">{row.original.label}</p>
              <p className="text-sm text-muted-foreground">{row.original.filename}</p>
            </div>
          ),
        }),
        resumeHelper.accessor((row) => row.text.length, {
          id: "characters",
          header: "Characters",
          sortFn: "basic",
        }),
        resumeHelper.accessor("updatedAt", {
          header: "Updated",
          sortFn: "datetime",
          cell: ({ getValue }) => formatWhen(getValue()),
        }),
        resumeHelper.display({
          id: "status",
          header: "Status",
          enableSorting: false,
          cell: ({ row }) =>
            row.original.id === activeId ? (
              <Badge>In use</Badge>
            ) : (
              <Badge variant="outline">Saved</Badge>
            ),
        }),
        resumeHelper.display({
          id: "actions",
          header: " ",
          enableSorting: false,
          cell: ({ row }) =>
            row.original.id === activeId ? (
              <p className="text-sm text-primary">Active</p>
            ) : (
              <form action={activate}>
                <input type="hidden" name="resumeId" value={row.original.id} />
                <SubmitButton
                  idle="Use this resume"
                  pendingLabel="Switching…"
                  variant="outline"
                  className="h-10"
                />
              </form>
            ),
        }),
      ]),
    [activate, activeId],
  );

  const revisionColumns = useMemo(
    () =>
      revisionHelper.columns([
        revisionHelper.accessor((row) => row.note || row.source, {
          id: "note",
          header: "Change",
        }),
        revisionHelper.accessor("createdAt", {
          header: "When",
          sortFn: "datetime",
          cell: ({ getValue }) => formatWhen(getValue()),
        }),
        revisionHelper.accessor((row) => row.text.length, {
          id: "characters",
          header: "Characters",
          sortFn: "basic",
        }),
        revisionHelper.display({
          id: "actions",
          header: " ",
          enableSorting: false,
          cell: ({ row }) => (
            <div className="flex flex-wrap gap-2">
              <ResumeRevisionDiffButton
                revision={row.original}
                previous={previousRevision.get(row.original.id) ?? null}
              />
              <form action={restore}>
                <input type="hidden" name="revisionId" value={row.original.id} />
                <Button type="submit" variant="outline" className="h-10">
                  Restore
                </Button>
              </form>
            </div>
          ),
        }),
      ]),
    [previousRevision, restore],
  );

  const resumeTable = useTable({
    features,
    columns: resumeColumns,
    data: resumes,
    getRowId: (row) => row.id,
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
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      pagination: { pageIndex: 0, pageSize: 8 },
    },
  });

  return (
    <div className="grid gap-4">
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <header className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold tracking-[-0.03em]">Resume versions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep a frontend resume and a product resume, then pick one before a comparison.
          </p>
        </header>
        <div className="px-2 py-1">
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
                      className={cell.column.id === "characters" ? "num text-right" : undefined}
                    >
                      <resumeTable.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <form action={rename} className="grid gap-3 border-t border-border px-5 py-4 sm:grid-cols-[1fr_auto]">
          <input type="hidden" name="resumeId" value={activeId} />
          <div className="grid gap-2">
            <label htmlFor={labelId} className="text-sm">
              Name this resume
            </label>
            <Input
              id={labelId}
              name="label"
              defaultValue={resumes.find((item) => item.id === activeId)?.label ?? "Resume"}
              className="h-11 bg-card dark:bg-input/30"
            />
          </div>
          <div className="flex items-end">
            <SubmitButton idle="Save name" pendingLabel="Saving…" className="h-11" />
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <header className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold tracking-[-0.03em]">Change history</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Every save, upload, and applied fix stays here.
          </p>
        </header>
        {revisions.length === 0 ? (
          <p className="px-5 py-4 text-sm text-muted-foreground">No earlier versions yet.</p>
        ) : (
          <>
            <div className="px-2 py-1">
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
                            cell.column.id === "characters" ? "num text-right" : undefined
                          }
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
              <div className="border-t border-border px-5 py-3">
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
                  total={revisions.length}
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
