import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {href ? (
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          />
        ) : null}
      </div>
      <p className="num mt-2 truncate text-xl font-medium tracking-[-0.03em]">{value}</p>
    </>
  );

  if (!href) {
    return <div className="bg-card px-4 py-4">{body}</div>;
  }

  return (
    <Link
      href={href}
      prefetch={true}
      className="group block bg-card px-4 py-4 transition-colors hover:bg-secondary/70"
    >
      {body}
    </Link>
  );
}
