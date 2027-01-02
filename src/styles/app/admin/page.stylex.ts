import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  page: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    backgroundColor: color.background,
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  card: {
    display: "grid",
    width: "100%",
    maxWidth: "42rem",
    gap: "1.5rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: {
      default: "1.5rem",
      "@media (min-width: 768px)": "2rem",
    },
  },
  kicker: {
    marginTop: "2rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    marginTop: "0.5rem",
    fontSize: "1.875rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  lead: {
    marginTop: "0.75rem",
    maxWidth: "36rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  stats: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  stat: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "1rem",
    paddingBlock: "0.75rem",
  },
  statLabel: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  statValue: {
    marginTop: "0.25rem",
    fontWeight: 500,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  btnH11: {
    height: "2.75rem",
  },
});
