"use client";

import { useActionState, useId, useState } from "react";
import { toast } from "@/lib/toast";
import { saveResumeAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
import { ResumeDropzone } from "@/components/forms/resume-dropzone";
import { SubmitButton } from "@/components/forms/submit-button";
import { Label } from "@/components/ui/label";
import { readFormFile, readFormString } from "@/lib/form/fields";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";

const initialState: FormActionState = {};

async function resumeFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await saveResumeAction({
    resume: readFormFile(formData, "resume"),
    resumeId: readFormString(formData, "resumeId") || undefined,
    label: readFormString(formData, "label") || undefined,
    asNew: readFormString(formData, "asNew") === "true",
  });
  const state = {
    ...toFormActionState(result),
    attempt: (_prev.attempt ?? 0) + 1,
  };
  if (state.data?.ok) toast.success("Resume saved.");
  if (state.serverError || state.validationErrors) {
    toast.error(state.serverError ?? "Upload a PDF resume and try again.");
  }
  return state;
}

async function onboardingResumeFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await saveResumeAction({
    resume: readFormFile(formData, "resume"),
    after: "onboarding",
  });
  const state = {
    ...toFormActionState(result),
    attempt: (_prev.attempt ?? 0) + 1,
  };
  if (state.serverError || state.validationErrors) {
    toast.error(state.serverError ?? "Upload a PDF resume and try again.");
  }
  return state;
}

export function ResumeForm({
  filename,
  after,
  resumeId,
  label,
  asNew = false,
  dropLabel,
}: {
  filename?: string;
  preview?: string;
  after?: "onboarding";
  showInsight?: boolean;
  resumeId?: string;
  label?: string;
  asNew?: boolean;
  dropLabel?: string;
}) {
  const labelId = useId();
  const [hasFile, setHasFile] = useState(false);
  const [state, formAction] = useActionState(
    guardFormAction(after === "onboarding" ? onboardingResumeFormAction : resumeFormAction),
    initialState,
  );

  return (
    <form key={state.attempt ?? 0} className="grid gap-5" action={formAction}>
      {resumeId ? <input type="hidden" name="resumeId" value={resumeId} /> : null}
      {asNew ? <input type="hidden" name="asNew" value="true" /> : null}
      {asNew ? (
        <div className="grid gap-2">
          <Label htmlFor={labelId}>Version name</Label>
          <input
            id={labelId}
            name="label"
            defaultValue={label ?? "New resume"}
            className="h-11 rounded-xl border border-input bg-card px-3 text-sm dark:bg-input/30"
          />
        </div>
      ) : null}
      <ResumeDropzone
        currentFilename={asNew ? undefined : filename}
        dropLabel={
          dropLabel ??
          (asNew
            ? "Drop a PDF to save another resume version"
            : "Drop a PDF to save this resume")
        }
        onFileChange={(file) => setHasFile(Boolean(file))}
      />
      <FormError result={state} />
      <SubmitButton
        idle={
          after === "onboarding"
            ? "Save and continue"
            : asNew
              ? "Save new version"
              : "Save resume"
        }
        pendingLabel="Saving resume…"
        className="h-11 w-full sm:w-auto"
        disabled={!hasFile}
      />
    </form>
  );
}
