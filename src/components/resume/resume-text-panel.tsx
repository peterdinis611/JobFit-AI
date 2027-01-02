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
import { styles } from "@/styles/components/resume/resume-text-panel.stylex";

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
