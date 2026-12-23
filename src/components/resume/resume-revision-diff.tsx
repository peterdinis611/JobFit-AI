"use client";

import { useMemo, useState } from "react";
import { TextDiffView } from "@/components/diff/text-diff-view";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ResumeRevision } from "@/lib/workspace";

function formatWhen(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ResumeRevisionDiffButton({
  revision,
  previous,
}: {
  revision: ResumeRevision;
  previous: ResumeRevision | null;
}) {
  const [open, setOpen] = useState(false);
  const leftLabel = previous ? previous.note || previous.source || "Earlier save" : "Empty";
  const rightLabel = revision.note || revision.source || "This save";

  return (
    <>
      <Button type="button" variant="outline" className="h-10" onClick={() => setOpen(true)}>
        Diff
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-hidden sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>Resume change</DialogTitle>
            <DialogDescription>
              {previous
                ? `From ${formatWhen(previous.createdAt)} to ${formatWhen(revision.createdAt)}.`
                : `First saved version from ${formatWhen(revision.createdAt)}.`}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border border-border">
            <TextDiffView
              leftLabel={leftLabel}
              rightLabel={rightLabel}
              leftText={previous?.text ?? ""}
              rightText={revision.text}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ResumeLatestDiff({
  currentLabel,
  currentText,
  previous,
}: {
  currentLabel: string;
  currentText: string;
  previous: ResumeRevision | null;
}) {
  const changed = useMemo(
    () => Boolean(previous && previous.text !== currentText),
    [currentText, previous],
  );

  if (!previous) return null;

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <header className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold tracking-[-0.03em]">Latest change</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {changed
            ? "Compare the resume in use with the save before it."
            : "The latest save matches the resume currently in use."}
        </p>
      </header>
      <TextDiffView
        leftLabel={previous.note || previous.source || "Previous save"}
        rightLabel={currentLabel}
        leftText={previous.text}
        rightText={currentText}
      />
    </article>
  );
}
