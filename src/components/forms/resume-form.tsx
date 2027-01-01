"use client";

import { useActionState, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { saveResumeAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
import { ResumeDropzone } from "@/components/forms/resume-dropzone";
import { SubmitButton } from "@/components/forms/submit-button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  const pasteId = useId();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const onboarding = after === "onboarding";
  const hasFile = Boolean(selectedFile);
  const pasted = resumeText.trim();
  const canSave = hasFile || pasted.length >= 80;
  const chosenName = selectedFile?.name ?? null;

  const [state, formAction] = useActionState(
    guardFormAction(async (prev: FormActionState, formData: FormData) => {
      const result = await saveResumeAction({
        resume: selectedResume(formData, selectedFile),
        resumeText: readFormString(formData, "resumeText") || undefined,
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
      <div className="grid gap-2">
        <div className="flex items-end justify-between gap-3">
          <Label htmlFor={pasteId}>Or paste the resume</Label>
          <p className="num text-xs text-muted-foreground">
            {pasted.length < 80
              ? `${Math.max(0, 80 - pasted.length)} more characters`
              : `${pasted.length} characters · ready`}
          </p>
        </div>
        <Textarea
          id={pasteId}
          name="resumeText"
          value={resumeText}
          onChange={(event) => setResumeText(event.target.value)}
          rows={8}
          maxLength={40000}
          placeholder="Paste the resume text if you do not have a PDF handy."
          className="min-h-40 bg-card dark:bg-input/30"
        />
      </div>
      <FormError result={state} title={RESUME_SAVE_FAILED} />
      <div className="resume-save-bar">
        <p className="resume-save-hint">
          {hasFile && chosenName
            ? `${chosenName} is attached. Save it to use this resume.`
            : pasted.length >= 80
              ? "Pasted text is ready. Save it to use this resume."
              : "Choose a PDF or paste at least 80 characters of resume text."}
        </p>
        <SubmitButton
          idle={
            onboarding
              ? canSave
                ? "Save and continue"
                : "Add a resume first"
              : asNew
                ? canSave
                  ? "Save new version"
                  : "Add a resume first"
                : canSave
                  ? "Save resume"
                  : "Add a resume first"
          }
          pendingLabel="Saving resume…"
          className="h-11 w-full sm:w-auto"
          disabled={!canSave}
        />
      </div>
    </form>
  );
}
