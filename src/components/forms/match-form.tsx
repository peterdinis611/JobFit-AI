"use client";

import { useActionState, useId, useState } from "react";
import { toast } from "sonner";
import { runMatchAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
import { FormSelect } from "@/components/forms/form-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  const resumeFieldId = useId();
  const [jobText, setJobText] = useState("");
  const [state, formAction] = useActionState(guardFormAction(matchFormAction), initialState);
  const chars = jobText.trim().length;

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
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={titleId}>Role</Label>
          <Input
            id={titleId}
            name="jobTitle"
            defaultValue={state.fields?.jobTitle}
            placeholder="e.g. Frontend engineer"
            disabled={!hasResume}
            className="h-11 bg-card dark:bg-input/30"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={companyId}>Company</Label>
          <Input
            id={companyId}
            name="company"
            defaultValue={state.fields?.company}
            placeholder="optional"
            disabled={!hasResume}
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
          disabled={!hasResume}
          placeholder="Paste the full opening: requirements, responsibilities, tools."
          className="min-h-52 bg-card dark:bg-input/30"
        />
      </div>
      <FormError result={state} />
      <SubmitButton
        idle="Check the fit"
        pendingLabel="Comparing…"
        disabled={!hasResume}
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
