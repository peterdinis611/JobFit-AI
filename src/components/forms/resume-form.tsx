"use client";

import { useActionState, useId, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { saveResumeAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
import { ResumeDropzone } from "@/components/forms/resume-dropzone";
import { SubmitButton } from "@/components/forms/submit-button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { readFormFile, readFormString } from "@/lib/form/fields";
import { fill } from "@/lib/i18n/config";
import { localizeMessage } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/provider";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import { layout } from "@/styles/layout.stylex";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/forms/resume-form.stylex";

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
  const { dict } = useI18n();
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
        toast.success(dict.resume.saved);
        router.refresh();
      }
      if (next.serverError || next.validationErrors) {
        toast.error(localizeMessage(dict, next.serverError) || dict.extra.errMissing);
      }
      return next;
    }),
    initialState,
  );

  return (
    <form {...stylex.props(styles.form)} action={formAction}>
      {resumeId ? <input type="hidden" name="resumeId" value={resumeId} /> : null}
      {asNew ? <input type="hidden" name="asNew" value="true" /> : null}
      {asNew ? (
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={labelId}>{dict.extra.versionName}</Label>
          <input
            id={labelId}
            name="label"
            defaultValue={label ?? dict.resume.newResume}
            {...stylex.props(styles.labelInput)}
          />
        </div>
      ) : null}
      <ResumeDropzone
        currentFilename={asNew ? undefined : filename}
        dropLabel={
          dropLabel ??
          (asNew ? dict.resume.dropAnother : dict.extra.saveThis)
        }
        onFileChange={setSelectedFile}
      />
      <div {...stylex.props(styles.field)}>
        <div {...stylex.props(styles.countRow)}>
          <Label htmlFor={pasteId}>{dict.extra.orPaste}</Label>
          <p {...sx("num", styles.count)}>
            {pasted.length < 80
              ? fill(dict.extra.moreChars, { count: Math.max(0, 80 - pasted.length) })
              : fill(dict.extra.readyChars, { count: pasted.length })}
          </p>
        </div>
        <Textarea
          id={pasteId}
          name="resumeText"
          value={resumeText}
          onChange={(event) => setResumeText(event.target.value)}
          rows={8}
          maxLength={40000}
          placeholder={dict.resume.pastePlaceholder}
          xstyle={[layout.area, styles.fieldSurface]}
        />
      </div>
      <FormError result={state} title={dict.extra.saveFailed} />
      <div className="resume-save-bar">
        <p className="resume-save-hint">
          {hasFile && chosenName
            ? fill(dict.extra.attached, { name: chosenName })
            : pasted.length >= 80
              ? dict.resume.pastedReady
              : dict.resume.needText}
        </p>
        <SubmitButton
          idle={
            onboarding
              ? canSave
                ? dict.resume.saveContinue
                : dict.resume.addFirst
              : asNew
                ? canSave
                  ? dict.resume.saveNew
                  : dict.resume.addFirst
                : canSave
                  ? dict.resume.saveResume
                  : dict.resume.addFirst
          }
          pendingLabel={dict.resume.savingResume}
          xstyle={styles.submit}
          disabled={!canSave}
        />
      </div>
    </form>
  );
}
