import type { Metadata } from "next";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  action: {
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    backgroundColor: color.primary,
    paddingInline: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: color.primaryForeground,
    textDecoration: "none",
  },
});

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
          <Link href="/sign-up" prefetch={true} {...stylex.props(styles.underline)}>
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
        {...stylex.props(styles.action)}
      >
        Back to sign in
      </Link>
    </AuthShell>
  );
}
