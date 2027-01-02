"use client";

import { useActionState, useId } from "react";
import * as stylex from "@stylexjs/stylex";
import { toast } from "@/lib/toast";
import { updateAnalysisTrackingAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
import { FormSelect } from "@/components/forms/form-select";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  applicationStatuses,
  type ApplicationStatus,
} from "@/lib/application-status";
import { statusCopy } from "@/lib/i18n/labels";
import { localizeMessage } from "@/lib/i18n/messages";
import { currentDictionary, useI18n } from "@/lib/i18n/provider";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import { styles } from "@/styles/components/analysis/analysis-tracking-form.stylex";

const initialState: FormActionState = {};

function dateValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

async function trackingAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await updateAnalysisTrackingAction({
    id: String(formData.get("id") ?? ""),
    status: String(formData.get("status") ?? "saved") as ApplicationStatus,
    notes: String(formData.get("notes") ?? ""),
    appliedAt: String(formData.get("appliedAt") ?? ""),
    followUpAt: String(formData.get("followUpAt") ?? ""),
    interviewAt: String(formData.get("interviewAt") ?? ""),
    deadlineAt: String(formData.get("deadlineAt") ?? ""),
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  const dict = currentDictionary();
  if (state.data?.ok) toast.success(dict.analyses.detailsSaved);
  if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
  return state;
}

export function AnalysisTrackingForm({
  id,
  status,
  notes,
  appliedAt,
  followUpAt,
  interviewAt,
  deadlineAt,
}: {
  id: string;
  status: ApplicationStatus;
  notes: string;
  appliedAt: string | null;
  followUpAt: string | null;
  interviewAt: string | null;
  deadlineAt: string | null;
}) {
  const { dict } = useI18n();
  const notesId = useId();
  const dateId = useId();
  const followId = useId();
  const interviewId = useId();
  const deadlineId = useId();
  const [state, formAction] = useActionState(guardFormAction(trackingAction), initialState);

  return (
    <form action={formAction} {...stylex.props(styles.form)}>
      <input type="hidden" name="id" value={id} />
      <div>
        <h2 {...stylex.props(styles.heading)}>{dict.extra.application}</h2>
        <p {...stylex.props(styles.lead)}>
          {dict.extra.applicationLead}
        </p>
      </div>
      <div {...stylex.props(styles.grid)}>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={`${id}-status`}>{dict.extra.status}</Label>
          <FormSelect
            id={`${id}-status`}
            name="status"
            defaultValue={status}
            options={applicationStatuses.map((value) => ({
              value,
              label: statusCopy(dict, value),
            }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={dateId}>{dict.extra.appliedOn}</Label>
          <Input
            id={dateId}
            name="appliedAt"
            type="date"
            defaultValue={dateValue(appliedAt)}
            xstyle={styles.input}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={followId}>{dict.extra.followUp}</Label>
          <Input
            id={followId}
            name="followUpAt"
            type="date"
            defaultValue={dateValue(followUpAt)}
            xstyle={styles.input}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={interviewId}>{dict.extra.interview}</Label>
          <Input
            id={interviewId}
            name="interviewAt"
            type="date"
            defaultValue={dateValue(interviewAt)}
            xstyle={styles.input}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={deadlineId}>{dict.extra.deadline}</Label>
          <Input
            id={deadlineId}
            name="deadlineAt"
            type="date"
            defaultValue={dateValue(deadlineAt)}
            xstyle={styles.input}
          />
        </div>
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor={notesId}>{dict.extra.notes}</Label>
        <Textarea
          id={notesId}
          name="notes"
          rows={4}
          defaultValue={notes}
          placeholder={dict.analyses.notePlaceholder}
          xstyle={styles.notes}
        />
      </div>
      <FormError result={state} />
      <SubmitButton
        idle={dict.analyses.saveApplication}
        pendingLabel={dict.analyses.saving}
        className={stylex.props(styles.submit).className}
      />
    </form>
  );
}
