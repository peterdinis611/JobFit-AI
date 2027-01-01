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
import { isConnectionError } from "@/lib/connection-error";
import { publicErrorMessage } from "@/lib/public-error";
import { parseJsonSafe } from "@/lib/safe-json";
import { parseRateLimitWait, rateLimitMessage, retryAfterFromResponse } from "@/lib/rate-limit-copy";
import {
  coverLanguages,
  coverLengths,
  coverTones,
  type CoverLanguage,
  type CoverLength,
  type CoverTone,
} from "@/lib/cover-letter";
import { fill } from "@/lib/i18n/config";
import { coverLanguageCopy, coverLengthCopy, coverToneCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";
import { layout } from "@/styles/layout";
import { sx } from "@/lib/sx";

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
  const { dict } = useI18n();
  const router = useRouter();
  const MATCH_FAILED = dict.common.matchFailed;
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
      setImportError(dict.match.invalidLink);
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
            dict.match.invalidLink;
          setImportError(message);
          setWaitSeconds(parseRateLimitWait(message));
          toast.error(message);
          return;
        }
        if (!result?.data?.jobText) {
          const message = dict.match.unreadable;
          setImportError(message);
          toast.error(message);
          return;
        }

        setJobTitle(result.data.jobTitle);
        setCompany(result.data.company);
        setJobText(result.data.jobText);
        setJobUrl(result.data.sourceUrl);
        setImportNotice(dict.match.imported);
        toast.success(dict.match.importedToast);
      } catch (error) {
        const message = isConnectionError(error)
          ? dict.common.connectionTimeout
          : dict.match.unopened;
        setImportError(message);
        toast.error(message);
      }
    });
  }

  async function runMatch() {
    if (!hasResume) {
      setFormError(dict.match.saveFirst);
      return;
    }
    if (jobText.trim().length < 80) {
      setFormError(dict.match.pasteOpening);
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
        throw new Error(dict.common.signInContinue);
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
          dict.common.matchStartFailed,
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
        throw new Error(dict.common.matchTimeout);
      }
      router.push(`/analyses/${analysisId}`);
    } catch (error) {
      const timeout =
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError");
      const message = timeout
        ? dict.common.matchTimeout
        : isConnectionError(error)
          ? dict.common.connectionTimeout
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
          <Label htmlFor={resumeFieldId}>{dict.match.resume}</Label>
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
        <Label htmlFor={jobLinkId}>{dict.match.jobLink}</Label>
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
            {importing ? dict.match.importing : dict.match.import}
          </Button>
        </div>
        <p {...stylex.props(styles.hint)}>
          {dict.match.importHint}
        </p>
        {jobUrl ? (
          <p {...stylex.props(styles.hint)}>
            {dict.match.savedPosting}{" "}
            <a href={jobUrl} target="_blank" rel="noreferrer" {...stylex.props(styles.underline)}>
              {jobUrl}
            </a>
          </p>
        ) : null}
        {importError ? <FormError fallback={importError} title={dict.match.notImported} /> : null}
        {importNotice ? <p {...stylex.props(styles.notice)}>{importNotice}</p> : null}
      </div>
      <div {...stylex.props(styles.twoCol)}>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={titleId}>{dict.match.role}</Label>
          <Input
            id={titleId}
            name="jobTitle"
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            placeholder={dict.match.rolePlaceholder}
            disabled={busy}
            xstyle={[layout.field, styles.fieldSurface]}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={companyId}>{dict.match.company}</Label>
          <Input
            id={companyId}
            name="company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder={dict.common.optional}
            disabled={busy}
            xstyle={[layout.field, styles.fieldSurface]}
          />
        </div>
      </div>
      <div {...stylex.props(styles.field)}>
        <div {...stylex.props(styles.countRow)}>
          <Label htmlFor={jobId}>{dict.match.jobOpening}</Label>
          <p
            {...sx(
              "num",
              styles.count,
              chars >= 80 ? styles.countReady : styles.countWait,
            )}
          >
            {chars < 80
              ? fill(dict.match.moreChars, { count: Math.max(0, 80 - chars) })
              : fill(dict.match.readyChars, { count: chars })}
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
          placeholder={dict.match.pastePlaceholder}
          xstyle={[styles.area, styles.fieldSurface]}
        />
      </div>
      <div {...stylex.props(styles.threeCol)}>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={toneId}>{dict.match.tone}</Label>
          <FormSelect
            id={toneId}
            name="tone"
            defaultValue={tone}
            onValueChange={(value) => setTone(value as CoverTone)}
            disabled={busy}
            options={coverTones.map((value) => ({ value, label: coverToneCopy(dict, value) }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={lengthId}>{dict.match.length}</Label>
          <FormSelect
            id={lengthId}
            name="length"
            defaultValue={length}
            onValueChange={(value) => setLength(value as CoverLength)}
            disabled={busy}
            options={coverLengths.map((value) => ({ value, label: coverLengthCopy(dict, value) }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={languageId}>{dict.match.language}</Label>
          <FormSelect
            id={languageId}
            name="language"
            defaultValue={language}
            onValueChange={(value) => setLanguage(value as CoverLanguage)}
            disabled={busy}
            options={coverLanguages.map((value) => ({
              value,
              label: coverLanguageCopy(dict, value),
            }))}
          />
        </div>
      </div>
      {matching ? <MatchProgress stage={stage} /> : null}
      <FormError fallback={formError} title={dict.match.didNotFinish} />
      <Button type="submit" disabled={!hasResume || busy} xstyle={styles.submit} data-tour="check-fit">
        {matching ? <Spinner /> : null}
        {matching
          ? dict.match.comparing
          : waitLeft > 0
            ? fill(dict.match.wait, { seconds: waitLeft })
            : dict.match.checkFit}
      </Button>
      {!hasResume ? (
        <p {...stylex.props(styles.notice)}>
          {dict.match.needResume}
        </p>
      ) : null}
    </form>
  );
}
