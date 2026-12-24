"use client";

import { useActionState } from "react";
import { applyResumeFixAction } from "@/server/actions/match";
import { SubmitButton } from "@/components/forms/submit-button";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import { toast } from "sonner";

const initialState: FormActionState = {};

async function applyAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await applyResumeFixAction({
    analysisId: String(formData.get("analysisId") ?? ""),
    fix: String(formData.get("fix") ?? ""),
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  if (state.serverError) toast.error(state.serverError);
  return state;
}

export function ApplyFixButton({
  analysisId,
  fix,
}: {
  analysisId: string;
  fix: string;
}) {
  const [, formAction] = useActionState(guardFormAction(applyAction), initialState);
  return (
    <form action={formAction}>
      <input type="hidden" name="analysisId" value={analysisId} />
      <input type="hidden" name="fix" value={fix} />
      <SubmitButton
        idle="Apply this fix"
        pendingLabel="Applying and comparing…"
        variant="outline"
        className="h-9"
      />
    </form>
  );
}
