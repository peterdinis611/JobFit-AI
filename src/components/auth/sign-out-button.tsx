"use client";

import * as stylex from "@stylexjs/stylex";
import { LogOut } from "@/components/icons";
import { signOutAction } from "@/server/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";
import {
  CONNECTION_TIMEOUT_MESSAGE,
  isConnectionError,
  isNextControlFlowError,
} from "@/lib/connection-error";
import { guardFormAction } from "@/lib/form/guard-action";
import { clearQueuedToast, queueToast, toast } from "@/lib/toast";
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

async function signOutFormAction() {
  queueToast("success", "Signed out.");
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
    toast.error(isConnectionError(error) ? CONNECTION_TIMEOUT_MESSAGE : "Sign out failed. Try again.");
  }
}

const guardedSignOut = guardFormAction(signOutFormAction);

export function SignOutButton({
  className,
  xstyle,
}: {
  className?: string;
  xstyle?: XStyle;
}) {
  return (
    <form action={guardedSignOut}>
      <SubmitButton
        idle={
          <>
            <LogOut />
            <span>Sign out</span>
          </>
        }
        pendingLabel="Signing out…"
        variant="ghost"
        className={className}
        xstyle={xstyle ?? (className ? undefined : styles.signOut)}
      />
    </form>
  );
}
