import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { StatusScreen } from "@/components/app/status-screen";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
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

export default function AuthNotFound() {
  return (
    <StatusScreen
      code="404"
      title="This account page is not here"
      description="Use sign in, create an account, or request a new password link."
      homeHref="/"
      homeLabel="Back to home"
      action={
        <Link
          href="/sign-in"
          prefetch={true}
          {...stylex.props(styles.action)}
        >
          Open sign in
        </Link>
      }
    />
  );
}
