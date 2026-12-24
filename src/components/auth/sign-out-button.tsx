"use client";

import { LogOut } from "lucide-react";
import { signOutAction } from "@/server/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";
import { guardFormAction } from "@/lib/form/guard-action";

async function signOutFormAction() {
  await signOutAction();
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
