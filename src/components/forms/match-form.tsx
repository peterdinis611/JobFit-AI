"use client";

import { useActionState, useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { importLinkedInJobAction } from "@/server/actions/linkedin-job";
import { runMatchAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
import { FormSelect } from "@/components/forms/form-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  CONNECTION_TIMEOUT_MESSAGE,
  isConnectionError,
} from "@/lib/connection-error";
import { readFormString } from "@/lib/form/fields";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";

const initialState: FormActionState = {};

async function matchFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const fields = {
    jobTitle: readFormString(formData, "jobTitle"),
    company: readFormString(formData, "company"),
    jobText: readFormString(formData, "jobText"),
    resumeId: readFormString(formData, "resumeId"),
  };
  const result = await runMatchAction({
    jobTitle: fields.jobTitle || undefined,
    company: fields.company || undefined,
    jobText: fields.jobText,
    resumeId: fields.resumeId || undefined,
  });
  const state = {
    ...toFormActionState(result),
    fields,
    attempt: (_prev.attempt ?? 0) + 1,
  };
  if (state.serverError || state.validationErrors) {
    toast.error(state.serverError ?? "Check the form and try again.");
  }
  return state;
}

export function MatchForm({
  hasResume,
  resumes = [],
  activeResumeId,
}: {
  hasResume: boolean;
  resumes?: Array<{ id: string; label: string }>;
  activeResumeId?: string;
}) {
  const titleId = useId();
  const companyId = useId();
  const jobId = useId();
  const linkedInId = useId();
  const resumeFieldId = useId();
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobText, setJobText] = useState("");
  const [linkedInUrl, setLinkedInUrl] = useState("");
  const [importError, setImportError] = useState("");
  const [importNotice, setImportNotice] = useState("");
  const [importing, startImport] = useTransition();
  const [state, formAction] = useActionState(guardFormAction(matchFormAction), initialState);
  const chars = jobText.trim().length;
  const locked = !hasResume || importing;

  function importFromLinkedIn() {
    const url = linkedInUrl.trim();
    if (!url) {
      setImportError("Paste a LinkedIn job link.");
      return;
    }

    setImportError("");
    setImportNotice("");
    startImport(async () => {
      try {
        const result = await importLinkedInJobAction({ url });
        if (result?.serverError || result?.validationErrors) {
          const message =
            result.serverError ??
            "Paste a LinkedIn job link, such as https://www.linkedin.com/jobs/view/1234567890.";
          setImportError(message);
          toast.error(message);
          return;
        }
        if (!result?.data?.jobText) {
          const message = "That LinkedIn opening could not be read. Paste the opening instead.";
          setImportError(message);
          toast.error(message);
          return;
        }

        setJobTitle(result.data.jobTitle);
        setCompany(result.data.company);
        setJobText(result.data.jobText);
        setImportNotice("Opening imported. Check the text, then compare it with the resume.");
        toast.success("LinkedIn opening imported.");
      } catch (error) {
        const message = isConnectionError(error)
          ? CONNECTION_TIMEOUT_MESSAGE
          : "That LinkedIn link could not be opened. Paste the opening instead.";
        setImportError(message);
        toast.error(message);
      }
    });
  }

  return (
    <form key={state.attempt ?? 0} className="grid gap-4" action={formAction}>
      {resumes.length > 1 ? (
        <div className="grid gap-2">
          <Label htmlFor={resumeFieldId}>Resume</Label>
          <FormSelect
            id={resumeFieldId}
            name="resumeId"
            defaultValue={activeResumeId}
            disabled={!hasResume}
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
        <Label htmlFor={linkedInId}>LinkedIn job link</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={linkedInId}
            value={linkedInUrl}
            onChange={(event) => setLinkedInUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (!locked) importFromLinkedIn();
              }
            }}
            inputMode="url"
            autoComplete="off"
            placeholder="https://www.linkedin.com/jobs/view/…"
            disabled={locked}
            className="h-11 bg-card dark:bg-input/30"
          />
          <Button
            type="button"
            variant="outline"
            disabled={locked}
            onClick={importFromLinkedIn}
            className="h-11 sm:w-auto"
          >
            {importing ? <Spinner /> : null}
            {importing ? "Importing…" : "Import"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Imports one public opening. If LinkedIn asks you to sign in, copy the text and paste it below.
        </p>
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
            disabled={locked}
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
            disabled={locked}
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
          disabled={locked}
          placeholder="Paste the full opening: requirements, responsibilities, tools."
          className="min-h-52 bg-card dark:bg-input/30"
        />
      </div>
      <FormError result={state} />
      <SubmitButton
        idle="Check the fit"
        pendingLabel="Comparing…"
        disabled={!hasResume || importing}
        className="h-11 w-full sm:w-auto"
      />
      {!hasResume ? (
        <p className="text-sm text-muted-foreground">
          Save a resume first. Then this opening can be compared.
        </p>
      ) : null}
    </form>
  );
}
