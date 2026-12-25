import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const metadata: Metadata = {
  title: "Confirmation failed",
  description: "The confirmation link is missing or expired.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthErrorPage() {
  return (
    <AuthShell
      title="Link expired"
      description="Open the latest confirmation email, or send a new one from sign in."
      footer={
        <>
          Need a new account?{" "}
          <Link href="/sign-up" prefetch={true} className="underline underline-offset-4">
            Create one
          </Link>
        </>
      }
    >
      <Alert>
        <AlertDescription>
          The confirmation link did not finish. Request another email, then open it in this browser.
        </AlertDescription>
      </Alert>
      <Link
        href="/sign-in"
        prefetch={true}
        className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        Back to sign in
      </Link>
    </AuthShell>
  );
}
