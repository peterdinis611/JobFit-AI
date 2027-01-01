"use client";

import { useMemo, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { TextDiffView } from "@/components/diff/text-diff-view";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatWhen } from "@/lib/format-date";
import type { ResumeRevision } from "@/lib/workspace";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  tall: {
    height: "2.5rem",
  },
  dialog: {
    maxHeight: "90vh",
    overflow: "hidden",
    maxWidth: {
      default: "calc(100% - 2rem)",
      "@media (min-width: 640px)": "64rem",
    },
  },
  frame: {
    overflow: "hidden",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
  },
  article: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  head: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  title: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});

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
      <Button type="button" variant="outline" xstyle={styles.tall} onClick={() => setOpen(true)}>
        Diff
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent xstyle={styles.dialog}>
          <DialogHeader>
            <DialogTitle>Resume change</DialogTitle>
            <DialogDescription>
              {previous
                ? `From ${formatWhen(previous.createdAt)} to ${formatWhen(revision.createdAt)}.`
                : `First saved version from ${formatWhen(revision.createdAt)}.`}
            </DialogDescription>
          </DialogHeader>
          <div {...stylex.props(styles.frame)}>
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
    <article {...stylex.props(styles.article)}>
      <header {...stylex.props(styles.head)}>
        <h2 {...stylex.props(styles.title)}>Latest change</h2>
        <p {...stylex.props(styles.lead)}>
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
