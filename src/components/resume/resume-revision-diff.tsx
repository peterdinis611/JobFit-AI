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
import { fill } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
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
  const { dict, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const leftLabel = previous ? previous.note || previous.source || dict.resume.earlier : dict.resume.empty;
  const rightLabel = revision.note || revision.source || dict.resume.thisSave;

  return (
    <>
      <Button type="button" variant="outline" xstyle={styles.tall} onClick={() => setOpen(true)}>
        {dict.extra.diff}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent xstyle={styles.dialog}>
          <DialogHeader>
            <DialogTitle>{dict.extra.resumeChange}</DialogTitle>
            <DialogDescription>
              {previous
                ? fill(dict.extra.fromTo, {
                    from: formatWhen(previous.createdAt, locale),
                    to: formatWhen(revision.createdAt, locale),
                  })
                : fill(dict.extra.firstSaved, { when: formatWhen(revision.createdAt, locale) })}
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
  const { dict } = useI18n();
  const changed = useMemo(
    () => Boolean(previous && previous.text !== currentText),
    [currentText, previous],
  );

  if (!previous) return null;

  return (
    <article {...stylex.props(styles.article)}>
      <header {...stylex.props(styles.head)}>
        <h2 {...stylex.props(styles.title)}>{dict.extra.latestChange}</h2>
        <p {...stylex.props(styles.lead)}>
          {changed ? dict.resume.compareLatest : dict.resume.latestMatches}
        </p>
      </header>
      <TextDiffView
        leftLabel={previous.note || previous.source || dict.resume.previous}
        rightLabel={currentLabel}
        leftText={previous.text}
        rightText={currentText}
      />
    </article>
  );
}
