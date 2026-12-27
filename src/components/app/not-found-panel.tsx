import Link from "next/link";
import { Button } from "@/components/ui/button";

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
      <h1 className="miss-rise miss-rise-2 text-2xl font-semibold tracking-[-0.04em]">{title}</h1>
      <p className="miss-rise miss-rise-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="miss-rise miss-rise-4 flex flex-wrap gap-3">
        <Button asChild className="h-10">
          <Link href={primaryHref} prefetch={true}>
            {primaryLabel}
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-10">
          <Link href={secondaryHref} prefetch={true}>
            {secondaryLabel}
          </Link>
        </Button>
      </div>
    </div>
  );
}
