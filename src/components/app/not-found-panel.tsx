import Link from "next/link";
import { Button } from "@/components/ui/button";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/app/not-found-panel.stylex";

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
