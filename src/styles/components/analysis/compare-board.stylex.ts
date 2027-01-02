import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  stack3: {
    display: "grid",
    gap: "0.75rem",
  },
  scoreBoard: {
    display: "grid",
    gap: "1.25rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "1fr auto 1fr",
    },
    alignItems: {
      default: "stretch",
      "@media (min-width: 1024px)": "center",
    },
  },
  railHead: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  kicker: {
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.16em",
    color: color.mutedForeground,
    textTransform: "uppercase",
  },
  railTitle: {
    marginTop: "0.25rem",
    textAlign: "left",
    fontSize: "1.125rem",
    fontWeight: 500,
    letterSpacing: "-0.03em",
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    color: "inherit",
  },
  hoverCard: {
    width: "18rem",
  },
  hoverTitle: {
    fontWeight: 500,
  },
  hoverMeta: {
    marginTop: "0.25rem",
    color: color.mutedForeground,
  },
  hoverHeadline: {
    marginTop: "0.5rem",
  },
  mutedSm: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  deltaBox: {
    justifySelf: "center",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.background,
    paddingInline: "1rem",
    paddingBlock: "0.75rem",
    textAlign: "center",
  },
  deltaValue: {
    marginTop: "0.25rem",
    fontSize: "1.875rem",
    letterSpacing: "-0.05em",
    color: color.primary,
  },
  deltaCopy: {
    marginTop: "0.25rem",
    maxWidth: "12rem",
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  chips: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  chip: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.background,
    paddingInline: "0.75rem",
    paddingBlock: "0.5rem",
  },
  chipKicker: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.14em",
    color: color.mutedForeground,
    textTransform: "uppercase",
  },
  chipValue: {
    marginTop: "0.25rem",
    fontSize: "1.125rem",
    letterSpacing: "-0.04em",
  },
  chipMeta: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  tabsList: {
    height: "auto",
    minHeight: "2rem",
    width: "100%",
    flexWrap: "wrap",
    justifyContent: "flex-start",
  },
  tabPad: {
    paddingTop: "1rem",
  },
  tabStack: {
    display: "grid",
    gap: "1rem",
    paddingTop: "1rem",
  },
  adviceStack: {
    display: "grid",
    gap: "1.5rem",
    paddingTop: "1rem",
  },
  panel: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  panelHead: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  heading: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  keywordBar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
  },
  popover: {
    width: "20rem",
  },
  popoverTitle: {
    fontWeight: 500,
  },
  popoverCopy: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  cols3: {
    marginTop: "0.75rem",
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  cols2: {
    marginTop: "0.75rem",
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  wrapBadges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  emptyTerms: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  accordion: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    paddingInline: "1.25rem",
  },
  accordionGrid: {
    display: "grid",
    gap: "1rem",
    paddingBottom: "0.75rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  pair: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1280px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  resultCard: {
    display: "grid",
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
  },
  resultTitle: {
    marginTop: "0.5rem",
    fontSize: "1.5rem",
    letterSpacing: "-0.04em",
  },
  resultHeadline: {
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  resultScore: {
    fontSize: "0.875rem",
  },
  btnH9: {
    height: "2.25rem",
  },
  btnH10Fit: {
    height: "2.5rem",
    width: "fit-content",
  },
});
