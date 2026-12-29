"use client";

import { useActionState, useId } from "react";
import { toast } from "@/lib/toast";
import {
  requestPasswordResetAction,
  updatePasswordAction,
} from "@/server/actions/auth";
import { FormError } from "@/components/forms/form-error";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { readFormString } from "@/lib/form/fields";
import { foldEmail } from "@/lib/normalize";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";

const initialState: FormActionState = {};

async function forgotFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const fields = { email: foldEmail(readFormString(formData, "email")) };
  const result = await requestPasswordResetAction({ email: fields.email });
  const state = { ...toFormActionState(result), fields, attempt: (_prev.attempt ?? 0) + 1 };
  if (state.data?.notice) toast.success(state.data.notice);
  if (state.serverError || state.validationErrors) {
    toast.error(state.serverError ?? "Check the form and try again.");
  }
  return state;
}

async function resetFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await updatePasswordAction({
    password: readFormString(formData, "password"),
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  if (state.serverError || state.validationErrors) {
    toast.error(state.serverError ?? "Check the form and try again.");
  }
  return state;
}

export function ForgotPasswordForm() {
  const emailId = useId();
  const [state, formAction] = useActionState(guardFormAction(forgotFormAction), initialState);

  return (
    <form key={state.attempt ?? 0} className="grid gap-4" action={formAction}>
      <div className="grid gap-2">
        <Label htmlFor={emailId}>Email</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.fields?.email}
          className="h-11 bg-background"
          onInput={(event) => {
            const next = foldEmail(event.currentTarget.value);
            if (event.currentTarget.value !== next) event.currentTarget.value = next;
          }}
        />
      </div>
      {state.data?.notice ? (
        <Alert>
          <AlertDescription>{state.data.notice}</AlertDescription>
        </Alert>
      ) : null}
      <FormError result={state} />
      <SubmitButton idle="Send reset link" pendingLabel="Sending link…" className="h-11 w-full" />
    </form>
  );
}

export function ResetPasswordForm() {
  const passwordId = useId();
  const [state, formAction] = useActionState(guardFormAction(resetFormAction), initialState);

  return (
    <form key={state.attempt ?? 0} className="grid gap-4" action={formAction}>
      <div className="grid gap-2">
        <Label htmlFor={passwordId}>New password</Label>
        <PasswordField
          id={passwordId}
          name="password"
          autoComplete="new-password"
          minLength={8}
          showStrength
        />
      </div>
      <FormError result={state} />
      <SubmitButton idle="Save password" pendingLabel="Saving password…" className="h-11 w-full" />
    </form>
  );
}
