import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  overview: {
    display: "grid",
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "1.15fr 0.85fr",
    },
  },
  improve: {
    padding: "1.25rem",
    borderRightStyle: "solid",
    borderRightColor: color.border,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    borderRightWidth: {
      default: 0,
      "@media (min-width: 1024px)": 1,
    },
    borderBottomWidth: {
      default: 1,
      "@media (min-width: 1024px)": 0,
    },
  },
  keep: {
    backgroundColor: "color-mix(in srgb, var(--primary) 4%, transparent)",
    padding: "1.25rem",
  },
  kicker: {
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.16em",
    color: color.primary,
    textTransform: "uppercase",
  },
  title: {
    marginTop: "0.5rem",
    fontSize: "1.25rem",
    fontWeight: 500,
    letterSpacing: "-0.03em",
  },
  numbered: {
    marginTop: "1rem",
    display: "grid",
    listStyleType: "decimal",
    gap: "0.75rem",
    paddingLeft: "1.25rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  keepList: {
    marginTop: "1rem",
    display: "grid",
    gap: "0.75rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  keepItem: {
    borderLeftWidth: 2,
    borderLeftStyle: "solid",
    borderLeftColor: "color-mix(in srgb, var(--primary) 40%, transparent)",
    paddingLeft: "0.75rem",
  },
  twoCol: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  list: {
    display: "grid",
    gap: "0.625rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  gapList: {
    display: "grid",
    gap: "0.75rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  rowStart: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.625rem",
  },
  dotFit: {
    marginTop: "0.5rem",
    width: "0.375rem",
    height: "0.375rem",
    flexShrink: 0,
    borderRadius: 999,
    backgroundColor: color.fit,
  },
  dotMiss: {
    marginTop: "0.5rem",
    width: "0.375rem",
    height: "0.375rem",
    flexShrink: 0,
    borderRadius: 999,
    backgroundColor: color.destructive,
  },
  skill: {
    fontWeight: 500,
  },
  muted: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  tabPad: {
    paddingTop: "1rem",
  },
  keywordsPad: {
    display: "grid",
    gap: "1rem",
    paddingTop: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  cardHeadRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  fixes: {
    display: "grid",
    listStyleType: "decimal",
    gap: "0.75rem",
    paddingLeft: "1.25rem",
    fontSize: "0.875rem",
  },
  fixItem: {
    display: "grid",
    gap: "0.5rem",
  },
  letter: {
    whiteSpace: "pre-wrap",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
  wrapBadges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  present: {
    borderColor: "color-mix(in srgb, var(--fit) 30%, var(--border))",
    backgroundColor: "color-mix(in srgb, var(--fit) 12%, var(--card))",
    color: color.fit,
  },
  missing: {
    borderColor: "color-mix(in srgb, var(--destructive) 28%, var(--border))",
    backgroundColor: "color-mix(in srgb, var(--destructive) 10%, var(--card))",
    color: color.destructive,
  },
});
