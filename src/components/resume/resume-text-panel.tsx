"use client";

import * as stylex from "@stylexjs/stylex";
import { CopyButton } from "@/components/analysis/copy-button";
import { DownloadResumeButton } from "@/components/resume/download-resume-button";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { formatWhen } from "@/lib/format-date";
import { fill } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  panel: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  head: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 640px)": "flex-end",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 640px)": "space-between",
    },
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
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  updated: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  tall: {
    height: "2.5rem",
  },
  text: {
    maxHeight: "28rem",
    overflow: "auto",
    whiteSpace: "pre-wrap",
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
});

export function ResumeTextPanel({
  label,
  filename,
  text,
  characters,
  words,
  updatedAt,
  resumeId,
  hasFile,
}: {
  label: string;
  filename: string;
  text: string;
  characters: number;
  words: number;
  updatedAt: string;
  resumeId: string;
  hasFile: boolean;
}) {
  const { dict, locale } = useI18n();
  return (
    <Collapsible defaultOpen={false} {...stylex.props(styles.panel)}>
      <header {...stylex.props(styles.head)}>
        <div>
          <h2 {...stylex.props(styles.title)}>
            {label} · {filename}
          </h2>
          <p {...stylex.props(styles.lead)}>
            {fill(dict.extra.textLead, { characters, words })}
          </p>
        </div>
        <div {...stylex.props(styles.actions)}>
          <p {...stylex.props(styles.updated)}>
            {fill(dict.extra.updatedAt, { when: formatWhen(updatedAt, locale) })}
          </p>
          <CopyButton text={text} label={dict.resume.copyText} />
          <DownloadResumeButton filename={filename} text={text} />
          {hasFile ? (
            <Button asChild variant="outline" xstyle={styles.tall}>
              <a href={`/api/resumes/${resumeId}/original`}>{dict.extra.downloadOriginal}</a>
            </Button>
          ) : null}
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" xstyle={styles.tall}>
              {dict.extra.showText}
            </Button>
          </CollapsibleTrigger>
        </div>
      </header>
      <CollapsibleContent>
        <pre {...stylex.props(styles.text)}>
          {text}
        </pre>
      </CollapsibleContent>
    </Collapsible>
  );
}
