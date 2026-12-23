"use client";

import { useActionState, useId } from "react";
import { toast } from "sonner";
import { updateAnalysisTrackingAction } from "@/server/actions/match";
import { FormError } from "@/components/forms/form-error";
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

const initialState: FormActionState = {};

async function trackingAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await updateAnalysisTrackingAction({
    id: String(formData.get("id") ?? ""),
    status: String(formData.get("status") ?? "saved") as ApplicationStatus,
    notes: String(formData.get("notes") ?? ""),
    appliedAt: String(formData.get("appliedAt") ?? ""),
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
}: {
  id: string;
  status: ApplicationStatus;
  notes: string;
  appliedAt: string | null;
}) {
  const notesId = useId();
  const dateId = useId();
  const [state, formAction] = useActionState(trackingAction, initialState);

  return (
    <form action={formAction} className="grid gap-4 rounded-2xl border border-border bg-card p-5">
      <input type="hidden" name="id" value={id} />
      <div>
        <h2 className="text-base font-semibold tracking-[-0.03em]">Application</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Track whether this opening is saved, sent, in interview, or closed.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-status`}>Status</Label>
          <select
            id={`${id}-status`}
            name="status"
            defaultValue={status}
            className="h-11 rounded-xl border border-input bg-card px-3 text-sm dark:bg-input/30"
          >
            {applicationStatuses.map((value) => (
              <option key={value} value={value}>
                {applicationStatusLabel(value)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor={dateId}>Applied on</Label>
          <Input
            id={dateId}
            name="appliedAt"
            type="date"
            defaultValue={appliedAt ? appliedAt.slice(0, 10) : ""}
            className="h-11 bg-card dark:bg-input/30"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={notesId}>Notes</Label>
        <Textarea
          id={notesId}
          name="notes"
          rows={4}
          defaultValue={notes}
          placeholder="Recruiter name, next step, or why this opening is on hold."
          className="bg-card dark:bg-input/30"
        />
      </div>
      <FormError result={state} />
      <SubmitButton idle="Save application" pendingLabel="Saving…" className="h-10 w-fit" />
    </form>
  );
}
