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
import { styles } from "@/styles/components/resume/resume-revision-diff.stylex";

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
