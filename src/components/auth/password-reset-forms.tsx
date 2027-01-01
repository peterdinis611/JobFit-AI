"use client";

import { useActionState, useId } from "react";
import * as stylex from "@stylexjs/stylex";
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
import { localizeMessage } from "@/lib/i18n/messages";
import { currentDictionary, useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";

const initialState: FormActionState = {};

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  input: {
    height: "2.75rem",
    backgroundColor: color.background,
  },
  submit: {
    height: "2.75rem",
    width: "100%",
  },
});

async function forgotFormAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const fields = { email: foldEmail(readFormString(formData, "email")) };
  const result = await requestPasswordResetAction({ email: fields.email });
  const state = { ...toFormActionState(result), fields, attempt: (_prev.attempt ?? 0) + 1 };
  if (state.data?.notice) toast.success(localizeMessage(currentDictionary(), state.data.notice));
  if (state.serverError || state.validationErrors) {
    const dict = currentDictionary();
    toast.error(localizeMessage(dict, state.serverError ?? dict.common.formCheck));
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
    const dict = currentDictionary();
    toast.error(localizeMessage(dict, state.serverError ?? dict.common.formCheck));
  }
  return state;
}

export function ForgotPasswordForm() {
  const { dict } = useI18n();
  const emailId = useId();
  const [state, formAction] = useActionState(guardFormAction(forgotFormAction), initialState);

  return (
    <form key={state.attempt ?? 0} {...stylex.props(styles.stack)} action={formAction}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor={emailId}>{dict.auth.email}</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.fields?.email}
          xstyle={styles.input}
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
      <SubmitButton idle={dict.auth.sendReset} pendingLabel={dict.auth.sendingLink} xstyle={styles.submit} />
    </form>
  );
}

export function ResetPasswordForm() {
  const { dict } = useI18n();
  const passwordId = useId();
  const [state, formAction] = useActionState(guardFormAction(resetFormAction), initialState);

  return (
    <form key={state.attempt ?? 0} {...stylex.props(styles.stack)} action={formAction}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor={passwordId}>{dict.auth.resetTitle}</Label>
        <PasswordField
          id={passwordId}
          name="password"
          autoComplete="new-password"
          minLength={8}
          showStrength
        />
      </div>
      <FormError result={state} />
      <SubmitButton idle={dict.auth.savePassword} pendingLabel={dict.auth.savingPassword} xstyle={styles.submit} />
    </form>
  );
}
