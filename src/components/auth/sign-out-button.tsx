"use client";

import * as stylex from "@stylexjs/stylex";
import { LogOut } from "@/components/icons";
import { signOutAction } from "@/server/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";
import { isConnectionError, isNextControlFlowError } from "@/lib/connection-error";
import { guardFormAction } from "@/lib/form/guard-action";
import { clearQueuedToast, queueToast, toast } from "@/lib/toast";
import { useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";
import { type XStyle } from "@/lib/sx";

const styles = stylex.create({
  signOut: {
    height: "2.25rem",
    width: "100%",
    justifyContent: "flex-start",
    gap: "0.5rem",
    paddingInline: "0.5rem",
    color: {
      default: color.sidebarForeground,
      ":hover": color.sidebarAccentForeground,
    },
    backgroundColor: {
      default: "transparent",
      ":hover": color.sidebarAccent,
    },
  },
});

function leaveForHome() {
  window.location.replace("/");
}

function signOutFormAction(copy: { signedOut: string; signOutFailed: string; timeout: string }) {
  return async function run() {
    queueToast("success", copy.signedOut);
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
