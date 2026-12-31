"use client";

import { useEffect, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { StatusScreen } from "@/components/app/status-screen";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { isConnectionError } from "@/lib/connection-error";

function errorDigest(error: unknown) {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" ? digest : null;
  }
  return null;
}

export function RouteError({
  error,
  retry,
  title,
  description,
  homeHref = "/",
  homeLabel = "Back to home",
  layout = "page",
}: {
  error: unknown;
  retry: () => void;
  title: string;
  description: string;
  homeHref?: string;
  homeLabel?: string;
  layout?: "page" | "panel";
}) {
  const [pending, startTransition] = useTransition();
  const digest = errorDigest(error);
  const timedOut = isConnectionError(error);
  const resolvedTitle = timedOut ? "The connection timed out" : title;
  const resolvedDescription = timedOut
    ? "The request did not finish. Retry to load this view again."
    : description;

  useEffect(() => {
    console.error(error);
  }, [error]);

  const actions = (
    <>
      <Button
        type="button"
        className="h-11 px-4"
        disabled={pending}
        onClick={() => startTransition(() => retry())}
      >
        {pending ? <Spinner /> : null}
        {pending ? "Retrying…" : timedOut ? "Retry request" : "Try again"}
      </Button>
      <Button asChild variant="outline" className="h-11 px-4">
        <Link href={homeHref} prefetch={true}>
          {homeLabel}
        </Link>
      </Button>
    </>
  );

  if (layout === "panel") {
    return (
      <ErrorPanel
        title={resolvedTitle}
        description={resolvedDescription}
        digest={digest}
        actions={actions}
      />
    );
  }

  return (
    <StatusScreen
      code="500"
      title={resolvedTitle}
      description={resolvedDescription}
      digest={digest}
      action={actions}
      showHomeLink={false}
    />
  );
}

function ErrorPanel({
  title,
  description,
  digest,
  actions,
}: {
  title: string;
  description: string;
  digest: string | null;
  actions: ReactNode;
}) {
  return (
    <div className="grid gap-4 rounded-2xl border border-border bg-card p-6">
      <p className="text-sm text-muted-foreground">500</p>
      <h1 className="text-2xl font-semibold tracking-[-0.04em]">{title}</h1>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      {digest ? (
        <p className="text-xs text-muted-foreground">Reference {digest}</p>
      ) : null}
      <div className="flex flex-wrap gap-3">{actions}</div>
    </div>
  );
}
