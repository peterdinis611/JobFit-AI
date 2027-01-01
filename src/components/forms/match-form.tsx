"use client";

import { useId, useState, useTransition } from "react";
import * as stylex from "@stylexjs/stylex";
import { useRetryWait } from "@/components/app/retry-wait";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { importJobAction } from "@/server/actions/linkedin-job";
import { FormError } from "@/components/forms/form-error";
import { MatchProgress, type MatchProgressStage } from "@/components/forms/match-progress";
import { FormSelect } from "@/components/forms/form-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  CONNECTION_TIMEOUT_MESSAGE,
  isConnectionError,
} from "@/lib/connection-error";
import { MATCH_TIMEOUT_MESSAGE } from "@/lib/match/timeout";
import { publicErrorMessage } from "@/lib/public-error";
import { parseJsonSafe } from "@/lib/safe-json";
import { INVALID_JOB_LINK } from "@/lib/job-board";
import { parseRateLimitWait, rateLimitMessage, retryAfterFromResponse } from "@/lib/rate-limit-copy";
import {
  coverLanguageLabel,
  coverLanguages,
  coverLengthLabel,
  coverLengths,
  coverToneLabel,
  coverTones,
  type CoverLanguage,
  type CoverLength,
  type CoverTone,
} from "@/lib/cover-letter";
import { color } from "@/styles/tokens.stylex";
import { layout } from "@/styles/layout";
import { sx } from "@/lib/sx";

const MATCH_FAILED = "The comparison could not finish. Retry when you are ready.";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  linkRow: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.5rem",
  },
  twoCol: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  threeCol: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  countRow: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  fieldSurface: {
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
  },
  importButton: {
    height: "2.75rem",
    width: {
      default: "100%",
      "@media (min-width: 640px)": "auto",
    },
  },
  hint: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  notice: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  count: {
    fontSize: "0.75rem",
    fontWeight: 500,
  },
  countReady: {
    color: color.primary,
  },
  countWait: {
    color: color.mutedForeground,
  },
  area: {
    minHeight: "13rem",
  },
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  submit: {
    height: "2.75rem",
    width: "100%",
  },
});

export function MatchForm({
  hasResume,
  resumes = [],
  activeResumeId,
}: {
  hasResume: boolean;
  resumes?: Array<{ id: string; label: string }>;
  activeResumeId?: string;
}) {
  const router = useRouter();
  const titleId = useId();
  const companyId = useId();
  const jobId = useId();
  const jobLinkId = useId();
  const resumeFieldId = useId();
  const toneId = useId();
  const lengthId = useId();
  const languageId = useId();
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobText, setJobText] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [resumeId, setResumeId] = useState(activeResumeId ?? "");
  const [jobLink, setJobLink] = useState("");
  const [importError, setImportError] = useState("");
  const [importNotice, setImportNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [stage, setStage] = useState<MatchProgressStage | null>(null);
  const [importing, startImport] = useTransition();
  const [matching, setMatching] = useState(false);
  const [tone, setTone] = useState<CoverTone>("direct");
  const [length, setLength] = useState<CoverLength>("standard");
  const [language, setLanguage] = useState<CoverLanguage>("auto");
  const [waitSeconds, setWaitSeconds] = useState(0);
  const waitLeft = useRetryWait(waitSeconds);
  const chars = jobText.trim().length;
  const busy = importing || matching || waitLeft > 0;

  function importFromLink() {
    const url = jobLink.trim();
    if (!url) {
      setImportError(INVALID_JOB_LINK);
      return;
    }

    setImportError("");
    setImportNotice("");
    setWaitSeconds(0);
    startImport(async () => {
      try {
        const result = await importJobAction({ url });
        if (result?.serverError || result?.validationErrors) {
          const message =
            result.serverError ??
            INVALID_JOB_LINK;
          setImportError(message);
          setWaitSeconds(parseRateLimitWait(message));
          toast.error(message);
          return;
        }
        if (!result?.data?.jobText) {
          const message = "That opening could not be read. Paste the opening instead.";
          setImportError(message);
          toast.error(message);
          return;
        }

        setJobTitle(result.data.jobTitle);
        setCompany(result.data.company);
        setJobText(result.data.jobText);
        setJobUrl(result.data.sourceUrl);
        setImportNotice("Opening imported. Check the text, then compare it with the resume.");
        toast.success("Opening imported.");
      } catch (error) {
        const message = isConnectionError(error)
          ? CONNECTION_TIMEOUT_MESSAGE
          : "That job link could not be opened. Paste the opening instead.";
        setImportError(message);
        toast.error(message);
      }
    });
  }

  async function runMatch() {
    if (!hasResume) {
      setFormError("Save a resume first. Then this opening can be compared.");
      return;
    }
    if (jobText.trim().length < 80) {
      setFormError("Paste the job opening, at least a few paragraphs.");
      return;
    }

    setFormError("");
    setWaitSeconds(0);
    setMatching(true);
    setStage("resume");

    try {
      const response = await fetch("/api/match", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: jobTitle.trim() || undefined,
          company: company.trim() || undefined,
          jobText,
          jobUrl: jobUrl || undefined,
          resumeId: resumeId || activeResumeId,
          tone,
          length,
          language,
        }),
        signal: AbortSignal.timeout(32_000),
      });

      if (response.status === 401) {
        throw new Error("Sign in to continue.");
      }
      if (response.status === 429) {
        const body = await response.text();
        const wait = retryAfterFromResponse(response, body);
        setWaitSeconds(wait);
        throw new Error(rateLimitMessage(wait));
      }
      if (!response.ok || !response.body) {
        const message = publicErrorMessage(
          await response.text(),
          "The comparison could not start. Retry when you are ready.",
        );
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let analysisId = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const payload = parseJsonSafe(line) as {
            stage?: string;
            id?: string;
            message?: string;
          };
          if (payload.stage === "resume" || payload.stage === "compare" || payload.stage === "save") {
            setStage(payload.stage);
          }
          if (payload.stage === "error") {
            throw new Error(publicErrorMessage(payload.message, MATCH_FAILED));
          }
          if (payload.stage === "done" && payload.id) {
            analysisId = payload.id;
          }
        }
      }

      if (!analysisId) {
        throw new Error(MATCH_TIMEOUT_MESSAGE);
      }
      router.push(`/analyses/${analysisId}`);
    } catch (error) {
      const timeout =
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError");
      const message = timeout
        ? MATCH_TIMEOUT_MESSAGE
        : isConnectionError(error)
          ? CONNECTION_TIMEOUT_MESSAGE
          : publicErrorMessage(
              error instanceof Error ? error.message : undefined,
              MATCH_FAILED,
            );
      setFormError(message);
      toast.error(message);
    } finally {
      setMatching(false);
      setStage(null);
    }
  }

  return (
    <form
      {...stylex.props(styles.stack)}
      onSubmit={(event) => {
        event.preventDefault();
        void runMatch();
      }}
    >
      {resumes.length > 1 ? (
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={resumeFieldId}>Resume</Label>
          <FormSelect
            id={resumeFieldId}
            name="resumeId"
            defaultValue={activeResumeId}
            onValueChange={setResumeId}
            disabled={busy}
            options={resumes.map((resume) => ({
              value: resume.id,
              label: resume.label,
            }))}
          />
        </div>
      ) : activeResumeId ? (
        <input type="hidden" name="resumeId" value={activeResumeId} />
      ) : null}
      <div {...stylex.props(styles.field)} data-tour="job-link">
        <Label htmlFor={jobLinkId}>Job link</Label>
        <div {...stylex.props(styles.linkRow)}>
          <Input
            id={jobLinkId}
            value={jobLink}
            onChange={(event) => {
              setJobLink(event.target.value);
              if (jobUrl && event.target.value.trim() !== jobUrl) setJobUrl("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (!busy) importFromLink();
              }
            }}
            inputMode="url"
            autoComplete="off"
            placeholder="LinkedIn, Kariera.sk, Indeed, Welcome to the Jungle…"
            disabled={busy}
            xstyle={[layout.field, styles.fieldSurface]}
          />
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={importFromLink}
            xstyle={styles.importButton}
          >
            {importing ? <Spinner /> : null}
            {importing ? "Importing…" : "Import"}
          </Button>
        </div>
        <p {...stylex.props(styles.hint)}>
          Imports one public opening from LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, or Welcome to the Jungle. If the page asks you to sign in, copy the text and paste it below.
        </p>
        {jobUrl ? (
          <p {...stylex.props(styles.hint)}>
            Saved posting:{" "}
            <a href={jobUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.underline)}>
              {jobUrl}
            </a>
          </p>
        ) : null}
        {importError ? <FormError fallback={importError} title="The opening was not imported" /> : null}
        {importNotice ? <p {...stylex.props(styles.notice)}>{importNotice}</p> : null}
      </div>
      <div {...stylex.props(styles.twoCol)}>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={titleId}>Role</Label>
          <Input
            id={titleId}
            name="jobTitle"
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            placeholder="e.g. Frontend engineer"
            disabled={busy}
            xstyle={[layout.field, styles.fieldSurface]}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={companyId}>Company</Label>
          <Input
            id={companyId}
            name="company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="optional"
            disabled={busy}
            xstyle={[layout.field, styles.fieldSurface]}
          />
        </div>
      </div>
      <div {...stylex.props(styles.field)}>
        <div {...stylex.props(styles.countRow)}>
          <Label htmlFor={jobId}>Job opening</Label>
          <p
            {...sx(
              "num",
              styles.count,
              chars >= 80 ? styles.countReady : styles.countWait,
            )}
          >
            {chars < 80 ? `${Math.max(0, 80 - chars)} more characters` : `${chars} characters · ready`}
          </p>
        </div>
        <Textarea
          id={jobId}
          name="jobText"
          value={jobText}
          onChange={(event) => setJobText(event.target.value)}
          required
          minLength={80}
          maxLength={20000}
          rows={10}
          disabled={busy}
          placeholder="Import a job link or paste the full opening: requirements, responsibilities, tools."
          xstyle={[styles.area, styles.fieldSurface]}
        />
      </div>
      <div {...stylex.props(styles.threeCol)}>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={toneId}>Cover letter tone</Label>
          <FormSelect
            id={toneId}
            name="tone"
            defaultValue={tone}
            onValueChange={(value) => setTone(value as CoverTone)}
            disabled={busy}
            options={coverTones.map((value) => ({ value, label: coverToneLabel(value) }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={lengthId}>Length</Label>
          <FormSelect
            id={lengthId}
            name="length"
            defaultValue={length}
            onValueChange={(value) => setLength(value as CoverLength)}
            disabled={busy}
            options={coverLengths.map((value) => ({ value, label: coverLengthLabel(value) }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={languageId}>Language</Label>
          <FormSelect
            id={languageId}
            name="language"
            defaultValue={language}
            onValueChange={(value) => setLanguage(value as CoverLanguage)}
            disabled={busy}
            options={coverLanguages.map((value) => ({
              value,
              label: coverLanguageLabel(value),
            }))}
          />
        </div>
      </div>
      {matching ? <MatchProgress stage={stage} /> : null}
      <FormError fallback={formError} title="The comparison did not finish" />
      <Button type="submit" disabled={!hasResume || busy} xstyle={styles.submit} data-tour="check-fit">
        {matching ? <Spinner /> : null}
        {matching
          ? "Comparing this opening…"
          : waitLeft > 0
            ? `Wait ${waitLeft}s`
            : "Check the fit"}
      </Button>
      {!hasResume ? (
        <p {...stylex.props(styles.notice)}>
          Paste or import the opening now. Save a PDF or pasted resume beside this form, then check the fit.
        </p>
      ) : null}
    </form>
  );
}
