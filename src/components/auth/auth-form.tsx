"use client";

import { useActionState, useId } from "react";
import { toast } from "@/lib/toast";
import { resendConfirmationAction, signInAction, signUpAction } from "@/server/actions/auth";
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

async function signInFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const fields = {
    email: foldEmail(readFormString(formData, "email")),
  };
  const result = await signInAction({
    email: fields.email,
    password: readFormString(formData, "password"),
    next: readFormString(formData, "next") || undefined,
  });
  const state = {
    ...toFormActionState(result),
    fields,
    attempt: (_prev.attempt ?? 0) + 1,
  };
  if (state.serverError || state.validationErrors) toast.error(state.serverError ?? "Check the form and try again.");
  return state;
}

async function signUpFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const fields = {
    displayName: readFormString(formData, "displayName"),
    email: foldEmail(readFormString(formData, "email")),
  };
  const result = await signUpAction({
    displayName: fields.displayName || undefined,
    email: fields.email,
    password: readFormString(formData, "password"),
  });
  const state = {
    ...toFormActionState(result),
    fields,
    attempt: (_prev.attempt ?? 0) + 1,
  };
  if (state.data?.notice) toast.success(state.data.notice);
  if (state.serverError || state.validationErrors) {
    toast.error(state.serverError ?? "Check the form and try again.");
  }
  return state;
}

async function resendFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const fields = {
    email: foldEmail(readFormString(formData, "email")),
  };
  const result = await resendConfirmationAction({ email: fields.email });
  const state = {
    ...toFormActionState(result),
    fields,
    attempt: (_prev.attempt ?? 0) + 1,
  };
  if (state.data?.notice) toast.success(state.data.notice);
  if (state.serverError || state.validationErrors) {
    toast.error(state.serverError ?? "Check the form and try again.");
  }
  return state;
}

function ResendConfirmation({ email }: { email: string }) {
  const [state, formAction] = useActionState(guardFormAction(resendFormAction), initialState);

  return (
    <form className="grid gap-3" action={formAction}>
      <input type="hidden" name="email" value={email} />
      {state.data?.notice ? (
        <Alert>
          <AlertDescription>{state.data.notice}</AlertDescription>
        </Alert>
      ) : null}
      <FormError result={state} />
      <SubmitButton
        idle="Send the confirmation email again"
        pendingLabel="Sending email…"
        variant="outline"
        className="h-11 w-full"
      />
    </form>
  );
}

export function SignInForm({ nextPath }: { nextPath?: string }) {
  const emailId = useId();
  const passwordId = useId();
  const [state, formAction] = useActionState(guardFormAction(signInFormAction), initialState);
  const needsConfirm = Boolean(state.serverError?.toLowerCase().includes("confirm your email"));

  return (
    <div className="grid gap-4">
      <form key={state.attempt ?? 0} className="grid gap-4" action={formAction}>
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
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
        <div className="grid gap-2">
          <Label htmlFor={passwordId}>Password</Label>
          <PasswordField id={passwordId} name="password" autoComplete="current-password" />
        </div>
        <FormError result={state} />
        <SubmitButton idle="Sign in" pendingLabel="Signing in…" className="h-11 w-full" />
      </form>
      {needsConfirm && state.fields?.email ? <ResendConfirmation email={state.fields.email} /> : null}
    </div>
  );
}

export function SignUpForm() {
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const [state, formAction] = useActionState(guardFormAction(signUpFormAction), initialState);

  return (
    <div className="grid gap-4">
      <form key={state.attempt ?? 0} className="grid gap-4" action={formAction}>
        <div className="grid gap-2">
          <Label htmlFor={nameId}>Name</Label>
          <Input
            id={nameId}
            name="displayName"
            autoComplete="name"
            defaultValue={state.fields?.displayName}
            className="h-11 bg-background"
          />
        </div>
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
        <div className="grid gap-2">
          <Label htmlFor={passwordId}>Password</Label>
          <PasswordField
            id={passwordId}
            name="password"
            autoComplete="new-password"
            minLength={8}
            showStrength
          />
        </div>
        <FormError result={state} />
        {state.data?.notice ? (
          <Alert>
            <AlertDescription>{state.data.notice}</AlertDescription>
          </Alert>
        ) : null}
        <SubmitButton
          idle="Create account"
          pendingLabel="Creating account…"
          className="h-11 w-full"
        />
      </form>
      {state.data?.notice && state.fields?.email ? (
        <ResendConfirmation email={state.fields.email} />
      ) : null}
    </div>
  );
}
