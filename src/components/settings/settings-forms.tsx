"use client";

import { useActionState, useId, useState } from "react";
import * as stylex from "@stylexjs/stylex";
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
import { localizeMessage } from "@/lib/i18n/messages";
import { currentDictionary, useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";
import { layout } from "@/styles/layout";

const initialState: FormActionState = {};

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  deleteStack: {
    display: "grid",
    gap: "0.75rem",
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  fieldSurface: {
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
  },
  submit: {
    height: "2.5rem",
    width: "fit-content",
  },
  confirmRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.5rem",
    fontSize: "0.875rem",
  },
  checkbox: {
    marginTop: "0.125rem",
  },
  confirmLabel: {
    alignItems: "flex-start",
    fontWeight: 400,
    lineHeight: 1.625,
  },
});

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
  const dict = currentDictionary();
  if (state.data?.notice) toast.success(localizeMessage(dict, state.data.notice));
  if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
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
  const dict = currentDictionary();
  if (state.data?.notice) toast.success(localizeMessage(dict, state.data.notice));
  if (state.serverError) toast.error(localizeMessage(dict, state.serverError));
  return state;
}

async function deleteFormAction(): Promise<FormActionState> {
  queueToast("success", currentDictionary().settings.deleted);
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
  const { dict } = useI18n();
  const nameId = useId();
  const emailId = useId();
  const [state, formAction] = useActionState(guardFormAction(accountFormAction), initialState);

  return (
    <form key={state.attempt ?? 0} action={formAction} {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor={nameId}>{dict.auth.name}</Label>
        <Input
          id={nameId}
          name="displayName"
          defaultValue={state.fields?.displayName ?? displayName}
          xstyle={[layout.field, styles.fieldSurface]}
        />
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor={emailId}>{dict.auth.email}</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          defaultValue={state.fields?.email ?? email}
          xstyle={[layout.field, styles.fieldSurface]}
          onInput={(event) => {
            const next = foldEmail(event.currentTarget.value);
            if (event.currentTarget.value !== next) event.currentTarget.value = next;
          }}
        />
      </div>
      <FormError result={state} />
      <SubmitButton idle={dict.settings.saveAccount} pendingLabel={dict.settings.saving} xstyle={styles.submit} />
    </form>
  );
}

export function PasswordSettingsForm() {
  const { dict } = useI18n();
  const passwordId = useId();
  const [state, formAction] = useActionState(guardFormAction(passwordFormAction), initialState);
  return (
    <form key={state.attempt ?? 0} action={formAction} {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor={passwordId}>{dict.extra.newPassword}</Label>
        <PasswordField
          id={passwordId}
          name="password"
          autoComplete="new-password"
          minLength={8}
          showStrength
        />
      </div>
      <FormError result={state} />
      <SubmitButton idle={dict.settings.updatePassword} pendingLabel={dict.settings.updating} xstyle={styles.submit} />
    </form>
  );
}

export function DeleteAccountForm() {
  const { dict } = useI18n();
  const confirmId = useId();
  const [confirmed, setConfirmed] = useState(false);
  const [, formAction] = useActionState(guardFormAction(deleteFormAction), initialState);
  return (
    <form action={formAction} {...stylex.props(styles.deleteStack)}>
      <div {...stylex.props(styles.confirmRow)}>
        <Checkbox
          id={confirmId}
          checked={confirmed}
          onCheckedChange={(value) => setConfirmed(value === true)}
          xstyle={styles.checkbox}
        />
        <Label htmlFor={confirmId} xstyle={styles.confirmLabel}>
          {dict.extra.confirmDelete}
        </Label>
      </div>
      <SubmitButton
        idle={dict.settings.deleteWorkspace}
        pendingLabel={dict.settings.deleting}
        variant="destructive"
        xstyle={styles.submit}
        disabled={!confirmed}
      />
    </form>
  );
}
