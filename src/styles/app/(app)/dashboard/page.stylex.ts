import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  btnH10: {
    height: "2.5rem",
  },
  btnH10Fit: {
    height: "2.5rem",
    width: "fit-content",
  },
  resumeCallout: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "color-mix(in srgb, var(--primary) 35%, transparent)",
    backgroundColor: "color-mix(in srgb, var(--primary) 4%, transparent)",
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  mediumFg: {
    fontWeight: 500,
    color: color.foreground,
  },
  calloutCopy: {
    marginTop: "0.25rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  stats: {
    display: "grid",
    gap: 1,
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.border,
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 1280px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  split: {
    display: "grid",
    alignItems: "start",
    gap: "1rem",
    gridTemplateColumns: {
      default: null,
      "@media (min-width: 1280px)": "minmax(0, 1.12fr) minmax(0, 0.88fr)",
    },
  },
  article: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  articleHead: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  sectionTitle: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  sectionCopy: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  pad5: {
    padding: "1.25rem",
  },
  innerStack: {
    display: "grid",
    gap: "1rem",
  },
  wrapGap2: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  mutedSm: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  weekHead: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  textLink: {
    fontSize: "0.875rem",
    color: color.primary,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  latest: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 768px)": "row",
    },
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    alignItems: {
      default: null,
      "@media (min-width: 768px)": "flex-end",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 768px)": "space-between",
    },
  },
  latestMeta: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  latestTitle: {
    marginTop: "0.5rem",
    fontSize: "1.5rem",
    letterSpacing: "-0.04em",
  },
  latestHeadline: {
    marginTop: "0.5rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  latestCompany: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  latestScoreRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    gap: "1rem",
  },
  scoreBlock: {
    display: "grid",
    minWidth: "10rem",
    gap: "0.5rem",
  },
  scoreValue: {
    fontSize: "3rem",
    letterSpacing: "-0.05em",
  },
  scoreFit: {
    color: color.fit,
  },
  scorePartial: {
    color: color.partial,
  },
  scoreMiss: {
    color: color.destructive,
  },
  wrapGap3: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  emptyLatest: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1.5rem",
  },
  medium: {
    fontWeight: 500,
  },
  emptyCopy: {
    marginTop: "0.25rem",
    maxWidth: "36rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  recent: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  recentHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  recentBody: {
    paddingInline: "0.5rem",
    paddingBlock: "0.25rem",
  },
});
