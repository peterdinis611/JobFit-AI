"use client";

import { LogOut } from "lucide-react";
import { signOutAction } from "@/server/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";
import {
  CONNECTION_TIMEOUT_MESSAGE,
  isConnectionError,
  isNextControlFlowError,
} from "@/lib/connection-error";
import { guardFormAction } from "@/lib/form/guard-action";
import { clearQueuedToast, queueToast, toast } from "@/lib/toast";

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

export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={guardedSignOut}>
      <SubmitButton
        idle={
          <>
            <LogOut />
            Sign out
          </>
        }
        pendingLabel="Signing out…"
        variant="ghost"
        className={
          className ??
          "h-9 w-full justify-start gap-2 px-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        }
      />
    </form>
  );
}
