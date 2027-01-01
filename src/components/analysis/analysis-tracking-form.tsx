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
  applicationStatusLabel,
  type ApplicationStatus,
} from "@/lib/application-status";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  form: {
    display: "grid",
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
  },
  heading: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  grid: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  input: {
    height: "2.75rem",
    backgroundColor: color.card,
  },
  notes: {
    backgroundColor: color.card,
  },
  submit: {
    height: "2.5rem",
    width: "fit-content",
  },
});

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
  if (state.data?.ok) toast.success("Opening details saved.");
  if (state.serverError) toast.error(state.serverError);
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
        <h2 {...stylex.props(styles.heading)}>Application</h2>
        <p {...stylex.props(styles.lead)}>
          Track whether this opening is saved, sent, in interview, or closed. Follow-up defaults to 7 days after you apply.
        </p>
      </div>
      <div {...stylex.props(styles.grid)}>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={`${id}-status`}>Status</Label>
          <FormSelect
            id={`${id}-status`}
            name="status"
            defaultValue={status}
            options={applicationStatuses.map((value) => ({
              value,
              label: applicationStatusLabel(value),
            }))}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={dateId}>Applied on</Label>
          <Input
            id={dateId}
            name="appliedAt"
            type="date"
            defaultValue={dateValue(appliedAt)}
            xstyle={styles.input}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={followId}>Follow-up</Label>
          <Input
            id={followId}
            name="followUpAt"
            type="date"
            defaultValue={dateValue(followUpAt)}
            xstyle={styles.input}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={interviewId}>Interview</Label>
          <Input
            id={interviewId}
            name="interviewAt"
            type="date"
            defaultValue={dateValue(interviewAt)}
            xstyle={styles.input}
          />
        </div>
        <div {...stylex.props(styles.field)}>
          <Label htmlFor={deadlineId}>Deadline</Label>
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
        <Label htmlFor={notesId}>Notes</Label>
        <Textarea
          id={notesId}
          name="notes"
          rows={4}
          defaultValue={notes}
          placeholder="Recruiter name, next step, or why this opening is on hold."
          xstyle={styles.notes}
        />
      </div>
      <FormError result={state} />
      <SubmitButton
        idle="Save application"
        pendingLabel="Saving…"
        className={stylex.props(styles.submit).className}
      />
    </form>
  );
}
