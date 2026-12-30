"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { importJobAction } from "@/server/actions/linkedin-job";
import { FormError } from "@/components/forms/form-error";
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
import { parseJsonSafe } from "@/lib/safe-json";

const STAGE_COPY = {
  resume: "Reading the resume",
  compare: "Comparing the opening",
  save: "Saving the result",
} as const;

type MatchStage = keyof typeof STAGE_COPY;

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
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobText, setJobText] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [resumeId, setResumeId] = useState(activeResumeId ?? "");
  const [jobLink, setJobLink] = useState("");
  const [importError, setImportError] = useState("");
  const [importNotice, setImportNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [stage, setStage] = useState<MatchStage | null>(null);
  const [importing, startImport] = useTransition();
  const [matching, setMatching] = useState(false);
  const chars = jobText.trim().length;
  const busy = importing || matching;

  function importFromLink() {
    const url = jobLink.trim();
    if (!url) {
      setImportError("Paste a job link from LinkedIn, Profesia.sk, Jobs.cz, or StartupJobs.cz.");
      return;
    }

    setImportError("");
    setImportNotice("");
    startImport(async () => {
      try {
        const result = await importJobAction({ url });
        if (result?.serverError || result?.validationErrors) {
          const message =
            result.serverError ??
            "Paste a job link from LinkedIn, Profesia.sk, Jobs.cz, or StartupJobs.cz.";
          setImportError(message);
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
        }),
        signal: AbortSignal.timeout(32_000),
      });

      if (response.status === 401) {
        throw new Error("Sign in to continue.");
      }
      if (!response.ok || !response.body) {
        const message = (await response.text()) || "The comparison could not start. Retry when you are ready.";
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
            throw new Error(payload.message || MATCH_TIMEOUT_MESSAGE);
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
      router.refresh();
    } catch (error) {
      const timeout =
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError");
      const message = timeout
        ? MATCH_TIMEOUT_MESSAGE
        : isConnectionError(error)
          ? CONNECTION_TIMEOUT_MESSAGE
          : error instanceof Error && error.message
            ? error.message
            : "The comparison could not finish. Retry when you are ready.";
      setFormError(message);
      toast.error(message);
    } finally {
      setMatching(false);
      setStage(null);
    }
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void runMatch();
      }}
    >
      {resumes.length > 1 ? (
        <div className="grid gap-2">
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
      <div className="grid gap-2">
        <Label htmlFor={jobLinkId}>Job link</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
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
            placeholder="LinkedIn, Profesia.sk, Jobs.cz, or StartupJobs.cz"
            disabled={busy}
            className="h-11 bg-card dark:bg-input/30"
          />
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={importFromLink}
            className="h-11 sm:w-auto"
          >
            {importing ? <Spinner /> : null}
            {importing ? "Importing…" : "Import"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Imports one public opening from LinkedIn, Profesia.sk, Jobs.cz, or StartupJobs.cz. If the page asks you to sign in, copy the text and paste it below.
        </p>
        {jobUrl ? (
          <p className="text-xs text-muted-foreground">
            Saved posting:{" "}
            <a href={jobUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
              {jobUrl}
            </a>
          </p>
        ) : null}
        {importError ? <p className="text-sm text-destructive">{importError}</p> : null}
        {importNotice ? <p className="text-sm text-muted-foreground">{importNotice}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={titleId}>Role</Label>
          <Input
            id={titleId}
            name="jobTitle"
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            placeholder="e.g. Frontend engineer"
            disabled={busy}
            className="h-11 bg-card dark:bg-input/30"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={companyId}>Company</Label>
          <Input
            id={companyId}
            name="company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="optional"
            disabled={busy}
            className="h-11 bg-card dark:bg-input/30"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <div className="flex items-end justify-between gap-3">
          <Label htmlFor={jobId}>Job opening</Label>
          <p
            className={`num text-xs font-medium ${
              chars >= 80 ? "text-primary" : "text-muted-foreground"
            }`}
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
          className="min-h-52 bg-card dark:bg-input/30"
        />
      </div>
      {matching ? (
        <ol className="grid gap-2 rounded-2xl border border-border bg-muted/30 px-4 py-3 text-sm" aria-live="polite">
          {(Object.keys(STAGE_COPY) as MatchStage[]).map((item) => {
            const order = ["resume", "compare", "save"] as const;
            const currentIndex = stage ? order.indexOf(stage) : -1;
            const itemIndex = order.indexOf(item);
            const state =
              itemIndex < currentIndex ? "done" : itemIndex === currentIndex ? "current" : "next";
            return (
              <li key={item} className={state === "next" ? "text-muted-foreground" : "text-foreground"}>
                {state === "done" ? "Done · " : state === "current" ? "Now · " : "Next · "}
                {STAGE_COPY[item]}
              </li>
            );
          })}
        </ol>
      ) : null}
      <FormError fallback={formError} />
      <Button type="submit" disabled={!hasResume || busy} className="h-11 w-full sm:w-auto">
        {matching ? <Spinner /> : null}
        {matching ? "Comparing…" : "Check the fit"}
      </Button>
      {!hasResume ? (
        <p className="text-sm text-muted-foreground">
          Paste or import the opening now. Upload a PDF beside this form, then check the fit.
        </p>
      ) : null}
    </form>
  );
}
