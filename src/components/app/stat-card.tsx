import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import * as stylex from "@stylexjs/stylex";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/app/stat-card.stylex";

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
      <div {...stylex.props(styles.header)}>
        <p {...stylex.props(styles.label)}>{label}</p>
        {href ? (
          <ArrowUpRight
            aria-hidden="true"
            {...stylex.props(styles.arrow)}
          />
        ) : null}
      </div>
      <p {...sx("num", styles.value)}>{value}</p>
    </>
  );

  if (!href) {
    return <div {...stylex.props(styles.card)}>{body}</div>;
  }

  return (
    <Link
      href={href}
      prefetch={true}
      {...stylex.props(styles.link)}
    >
      {body}
    </Link>
  );
}
