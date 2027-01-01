import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import * as stylex from "@stylexjs/stylex";
import { sx } from "@/lib/sx";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  arrow: {
    width: "0.875rem",
    height: "0.875rem",
    color: {
      default: "color-mix(in srgb, var(--muted-foreground) 60%, transparent)",
      [stylex.when.ancestor(":hover")]: color.primary,
    },
    transform: {
      default: "none",
      [stylex.when.ancestor(":hover")]: "translate(0.125rem, -0.125rem)",
    },
    transitionProperty: "transform, color",
    transitionDuration: "150ms",
  },
  value: {
    marginTop: "0.5rem",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontSize: "1.25rem",
    fontWeight: 500,
    letterSpacing: "-0.03em",
  },
  card: {
    backgroundColor: color.card,
    paddingInline: "1rem",
    paddingBlock: "1rem",
  },
  link: {
    display: "block",
    backgroundColor: {
      default: color.card,
      ":hover": "color-mix(in srgb, var(--secondary) 70%, transparent)",
    },
    paddingInline: "1rem",
    paddingBlock: "1rem",
    transitionProperty: "color, background-color, border-color, text-decoration-color, fill, stroke",
  },
});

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
