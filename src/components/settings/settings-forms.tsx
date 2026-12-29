"use client";

import { useActionState, useId, useState } from "react";
import { clearQueuedToast, queueToast, toast } from "@/lib/toast";
import {
  changePasswordAction,
  deleteAccountAction,
  updateAccountAction,
} from "@/server/actions/account";
import { FormError } from "@/components/forms/form-error";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isNextControlFlowError } from "@/lib/connection-error";
import { readFormString } from "@/lib/form/fields";
import { foldEmail } from "@/lib/normalize";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";

const initialState: FormActionState = {};

async function accountFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const fields = {
    displayName: readFormString(formData, "displayName"),
    email: foldEmail(readFormString(formData, "email")),
  };
  const result = await updateAccountAction(fields);
  const state = { ...toFormActionState(result), fields, attempt: (_prev.attempt ?? 0) + 1 };
  if (state.data?.notice) toast.success(state.data.notice);
  if (state.serverError) toast.error(state.serverError);
  return state;
}

async function passwordFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await changePasswordAction({
    password: readFormString(formData, "password"),
  });
  const state = { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
  if (state.data?.notice) toast.success(state.data.notice);
  if (state.serverError) toast.error(state.serverError);
  return state;
}

async function deleteFormAction(): Promise<FormActionState> {
  queueToast("success", "Workspace deleted.");
  try {
    const result = await deleteAccountAction();
    clearQueuedToast();
    return toFormActionState(result);
  } catch (error) {
    if (isNextControlFlowError(error)) throw error;
    clearQueuedToast();
    throw error;
  }
}

export function AccountSettingsForm({
  displayName,
  email,
}: {
  displayName: string;
  email: string;
}) {
  const nameId = useId();
  const emailId = useId();
  const [state, formAction] = useActionState(guardFormAction(accountFormAction), initialState);

  return (
    <form key={state.attempt ?? 0} action={formAction} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor={nameId}>Name</Label>
        <Input
          id={nameId}
          name="displayName"
          defaultValue={state.fields?.displayName ?? displayName}
          className="h-11 bg-card dark:bg-input/30"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={emailId}>Email</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          defaultValue={state.fields?.email ?? email}
          className="h-11 bg-card dark:bg-input/30"
          onInput={(event) => {
            const next = foldEmail(event.currentTarget.value);
            if (event.currentTarget.value !== next) event.currentTarget.value = next;
          }}
        />
      </div>
      <FormError result={state} />
      <SubmitButton idle="Save account" pendingLabel="Saving…" className="h-10 w-fit" />
    </form>
  );
}

export function PasswordSettingsForm() {
  const passwordId = useId();
  const [state, formAction] = useActionState(guardFormAction(passwordFormAction), initialState);
  return (
    <form key={state.attempt ?? 0} action={formAction} className="grid gap-4">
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
      <SubmitButton idle="Update password" pendingLabel="Updating…" className="h-10 w-fit" />
    </form>
  );
}

export function DeleteAccountForm() {
  const confirmId = useId();
  const [confirmed, setConfirmed] = useState(false);
  const [, formAction] = useActionState(guardFormAction(deleteFormAction), initialState);
  return (
    <form action={formAction} className="grid gap-3">
      <div className="flex items-start gap-2 text-sm">
        <Checkbox
          id={confirmId}
          checked={confirmed}
          onCheckedChange={(value) => setConfirmed(value === true)}
          className="mt-0.5"
        />
        <Label htmlFor={confirmId} className="items-start font-normal leading-relaxed">
          I understand this removes the saved resumes and analyses from this workspace.
        </Label>
      </div>
      <SubmitButton
        idle="Delete workspace"
        pendingLabel="Deleting…"
        variant="destructive"
        className="h-10 w-fit"
        disabled={!confirmed}
      />
    </form>
  );
}
