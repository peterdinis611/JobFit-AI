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
  fitPanel: {
    display: "grid",
    gap: "0.5rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
  },
  fitHead: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  mutedSm: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  numSm: {
    fontSize: "0.875rem",
  },
  deletePanel: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    alignItems: {
      default: null,
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 640px)": "space-between",
    },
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
  cardHeader: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    alignItems: {
      default: null,
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 640px)": "space-between",
    },
  },
  wrapGap2: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  keywordList: {
    marginTop: "0.75rem",
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  article: {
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
  pad5: {
    padding: "1.25rem",
  },
});
