import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { Button } from "@/components/ui/button";
import { sx } from "@/lib/sx";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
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
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  button: {
    height: "2.5rem",
  },
});

export function NotFoundPanel({
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: {
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
}) {
  return (
    <div className="miss-panel miss-card">
      <span className="miss-scan" aria-hidden />
      <p className="miss-code miss-stamp">404</p>
      <div className="miss-mark miss-rise" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <h1 {...sx("miss-rise miss-rise-2", styles.title)}>{title}</h1>
      <p {...sx("miss-rise miss-rise-3", styles.description)}>
        {description}
      </p>
      <div {...sx("miss-rise miss-rise-4", styles.actions)}>
        <Button asChild xstyle={styles.button}>
          <Link href={primaryHref} prefetch={true}>
            {primaryLabel}
          </Link>
        </Button>
        <Button asChild variant="outline" xstyle={styles.button}>
          <Link href={secondaryHref} prefetch={true}>
            {secondaryLabel}
          </Link>
        </Button>
      </div>
    </div>
  );
}
