import type { Metadata } from "next";
import Link from "next/link";
import { StatusScreen } from "@/components/app/status-screen";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page is not part of jobfitAI.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="This page is not here"
      description="The link may be old, or the opening was removed. Go back to the dashboard or start from the home page."
      homeHref="/"
      homeLabel="Back to home"
      action={
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Open dashboard
        </Link>
      }
    />
  );
}
