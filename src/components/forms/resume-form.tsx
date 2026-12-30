"use client";

import { useActionState, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { saveResumeAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
import { ResumeDropzone } from "@/components/forms/resume-dropzone";
import { SubmitButton } from "@/components/forms/submit-button";
import { Label } from "@/components/ui/label";
import { readFormFile, readFormString } from "@/lib/form/fields";
import { RESUME_ERRORS, RESUME_SAVE_FAILED } from "@/lib/resume/errors";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";

const initialState: FormActionState = {};

function selectedResume(formData: FormData, fallback: File | null) {
  return readFormFile(formData, "resume") ?? (fallback && fallback.size > 0 ? fallback : undefined);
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
  const router = useRouter();
  const labelId = useId();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const onboarding = after === "onboarding";
  const hasFile = Boolean(selectedFile);
  const chosenName = selectedFile?.name ?? null;

  const [state, formAction] = useActionState(
    guardFormAction(async (prev: FormActionState, formData: FormData) => {
      const result = await saveResumeAction({
        resume: selectedResume(formData, selectedFile),
        resumeId: onboarding ? undefined : readFormString(formData, "resumeId") || undefined,
        label: onboarding ? undefined : readFormString(formData, "label") || undefined,
        asNew: onboarding ? undefined : readFormString(formData, "asNew") === "true",
        after: onboarding ? "onboarding" : undefined,
      });
      const next = {
        ...toFormActionState(result),
        attempt: (prev.attempt ?? 0) + 1,
      };
      if (next.data?.ok) {
        toast.success("Resume saved.");
        router.refresh();
      }
      if (next.serverError || next.validationErrors) {
        toast.error(next.serverError ?? RESUME_ERRORS.missing);
      }
      return next;
    }),
    initialState,
  );

  return (
    <form className="grid gap-5" action={formAction}>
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
        onFileChange={setSelectedFile}
      />
      <FormError result={state} title={RESUME_SAVE_FAILED} />
      <div className="resume-save-bar">
        <p className="resume-save-hint">
          {hasFile && chosenName
            ? `${chosenName} is attached. Save it to use this resume.`
            : "Choose a PDF first. Save stays off until a file is attached."}
        </p>
        <SubmitButton
          idle={
            onboarding
              ? hasFile
                ? "Save and continue"
                : "Choose a PDF first"
              : asNew
                ? hasFile
                  ? "Save new version"
                  : "Choose a PDF first"
                : hasFile
                  ? "Save resume"
                  : "Choose a PDF first"
          }
          pendingLabel="Saving resume…"
          className="h-11 w-full sm:w-auto"
          disabled={!hasFile}
        />
      </div>
    </form>
  );
}
