import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  body: {
    minHeight: "100%",
    backgroundColor: color.background,
    fontFamily: 'var(--font-sans)',
    color: color.foreground,
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  },
  page: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  card: {
    width: "100%",
    maxWidth: "32rem",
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
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    marginTop: "0.5rem",
    fontSize: "1.875rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  copy: {
    marginTop: "0.75rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  digest: {
    marginTop: "0.75rem",
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  button: {
    marginTop: "1.5rem",
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    backgroundColor: color.primary,
    paddingInline: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: color.primaryForeground,
    borderWidth: 0,
    ":disabled": {
      opacity: 0.5,
    },
  },
});
