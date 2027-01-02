import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  hero: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 1024px)": "row",
    },
    gap: "1rem",
    alignItems: {
      default: null,
      "@media (min-width: 1024px)": "flex-start",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 1024px)": "space-between",
    },
  },
  crumb: {
    marginBottom: "0.75rem",
  },
  meta: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  postingWrap: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
  },
  postingLink: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  headline: {
    marginTop: "0.5rem",
    fontSize: "1.875rem",
    fontWeight: 500,
    letterSpacing: "-0.04em",
  },
  summary: {
    marginTop: "0.75rem",
    maxWidth: "48rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  meter: {
    marginTop: "1rem",
    maxWidth: "24rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  btnH10: {
    height: "2.5rem",
  },
  btnH10Fit: {
    height: "2.5rem",
    width: "fit-content",
  },
  data: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  dataTitle: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  dataCopy: {
    marginTop: "0.25rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  dataActions: {
    marginTop: "1rem",
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  mutedSm: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});
