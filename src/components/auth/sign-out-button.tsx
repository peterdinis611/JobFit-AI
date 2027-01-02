"use client";

import { LogOut } from "@/components/icons";
import { signOutAction } from "@/server/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";
import { isConnectionError, isNextControlFlowError } from "@/lib/connection-error";
import { guardFormAction } from "@/lib/form/guard-action";
import { clearQueuedToast, queueToast, toast } from "@/lib/toast";
import { useI18n } from "@/lib/i18n/provider";
import { type XStyle } from "@/lib/sx";
import { styles } from "@/styles/components/auth/sign-out-button.stylex";

function leaveForHome() {
  window.location.replace("/");
}

function signOutFormAction(copy: {
  signedOut: string;
  signedOutDetail: string;
  signOutFailed: string;
  timeout: string;
}) {
  return async function run() {
    queueToast("success", copy.signedOut, copy.signedOutDetail);
    try {
      const result = await signOutAction();
      if (result?.serverError) {
        clearQueuedToast();
        toast.error(result.serverError);
        return;
      }
      leaveForHome();
    } catch (error) {
      if (isNextControlFlowError(error)) {
        leaveForHome();
        return;
      }
      clearQueuedToast();
      toast.error(isConnectionError(error) ? copy.timeout : copy.signOutFailed);
    }
  };
}

export function SignOutButton({
  className,
  xstyle,
}: {
  className?: string;
  xstyle?: XStyle;
}) {
  const { dict } = useI18n();
  const guardedSignOut = guardFormAction(
    signOutFormAction({
      signedOut: dict.common.signedOut,
      signedOutDetail: dict.toast.signedOutDetail,
      signOutFailed: dict.common.signOutFailed,
      timeout: dict.common.connectionTimeout,
    }),
  );
  return (
    <form action={guardedSignOut}>
      <SubmitButton
        idle={
          <>
            <LogOut />
            <span>{dict.common.signOut}</span>
          </>
        }
        pendingLabel={dict.common.signingOut}
        variant="ghost"
        className={className}
        xstyle={xstyle ?? (className ? undefined : styles.signOut)}
      />
    </form>
  );
}
