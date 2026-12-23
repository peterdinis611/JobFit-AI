import Link from "next/link";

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
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="num mt-2 truncate text-xl tracking-[-0.03em]">{value}</p>
    </>
  );

  if (!href) {
    return <div className="bg-card px-4 py-4">{body}</div>;
  }

  return (
    <Link
      href={href}
      prefetch={true}
      className="block bg-card px-4 py-4 transition-colors hover:bg-secondary"
    >
      {body}
    </Link>
  );
}
