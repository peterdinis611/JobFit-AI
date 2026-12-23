"use client";

import { CopyButton } from "@/components/analysis/copy-button";
import { DownloadResumeButton } from "@/components/resume/download-resume-button";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

function formatWhen(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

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
  return (
    <Collapsible defaultOpen={false} className="overflow-hidden rounded-2xl border border-border bg-card">
      <header className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-[-0.03em]">
            {label} · {filename}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Text read from the PDF · {characters} characters · {words} words
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-muted-foreground">Updated {formatWhen(updatedAt)}</p>
          <CopyButton text={text} label="Copy text" />
          <DownloadResumeButton filename={filename} text={text} />
          {hasFile ? (
            <Button asChild variant="outline" className="h-10">
              <a href={`/api/resumes/${resumeId}/original`}>Download original</a>
            </Button>
          ) : null}
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" className="h-10">
              Show text
            </Button>
          </CollapsibleTrigger>
        </div>
      </header>
      <CollapsibleContent>
        <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap px-5 py-4 text-sm leading-relaxed">
          {text}
        </pre>
      </CollapsibleContent>
    </Collapsible>
  );
}
