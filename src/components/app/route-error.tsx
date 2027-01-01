"use client";

import { useEffect, useTransition, type ReactNode } from "react";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { StatusScreen } from "@/components/app/status-screen";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { isConnectionError } from "@/lib/connection-error";
import { fill } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  action: {
    height: "2.75rem",
    paddingInline: "1rem",
  },
  panel: {
    display: "grid",
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.5rem",
  },
  code: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    fontSize: "1.5rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  description: {
    maxWidth: "36rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  digest: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
});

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
  homeLabel,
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
  const { dict } = useI18n();
  const [pending, startTransition] = useTransition();
  const digest = errorDigest(error);
  const timedOut = isConnectionError(error);
  const resolvedTitle = timedOut ? dict.common.timedOut : title;
  const resolvedDescription = timedOut ? dict.common.timedOutDetail : description;

  useEffect(() => {
    console.error(error);
  }, [error]);

  const actions = (
    <>
      <Button
        type="button"
        xstyle={styles.action}
        disabled={pending}
        onClick={() => startTransition(() => retry())}
      >
        {pending ? <Spinner /> : null}
        {pending ? dict.common.retrying : timedOut ? dict.common.retry : dict.common.tryAgain}
      </Button>
      <Button asChild variant="outline" xstyle={styles.action}>
        <Link href={homeHref} prefetch={true}>
          {homeLabel ?? dict.common.backHome}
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
  const { dict } = useI18n();
  return (
    <div {...stylex.props(styles.panel)}>
      <p {...stylex.props(styles.code)}>500</p>
      <h1 {...stylex.props(styles.title)}>{title}</h1>
      <p {...stylex.props(styles.description)}>{description}</p>
      {digest ? (
        <p {...stylex.props(styles.digest)}>{fill(dict.extra.reference, { digest })}</p>
      ) : null}
      <div {...stylex.props(styles.actions)}>{actions}</div>
    </div>
  );
}
