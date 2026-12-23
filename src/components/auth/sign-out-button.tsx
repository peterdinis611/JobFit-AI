"use client";

import { LogOut } from "lucide-react";
import { signOutAction } from "@/server/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";

async function signOutFormAction() {
  await signOutAction();
}

export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOutFormAction}>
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
