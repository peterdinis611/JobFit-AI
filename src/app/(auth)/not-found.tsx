import Link from "next/link";
import { StatusScreen } from "@/components/app/status-screen";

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
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Open sign in
        </Link>
      }
    />
  );
}
