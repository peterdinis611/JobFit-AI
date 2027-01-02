import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  main: {
    minHeight: "100svh",
    backgroundColor: color.background,
    paddingInline: "1rem",
    paddingBlock: "2rem",
    color: color.foreground,
  },
  wrap: {
    marginInline: "auto",
    display: "grid",
    maxWidth: "64rem",
    gap: "2rem",
  },
  kicker: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    marginTop: "0.25rem",
    fontSize: "1.875rem",
    letterSpacing: "-0.04em",
  },
  section: {
    display: "grid",
    gap: "0.75rem",
  },
  sectionTitle: {
    fontSize: "1.125rem",
    letterSpacing: "-0.03em",
  },
  iframe: {
    width: "100%",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: "#fff",
  },
  confirm: {
    height: "820px",
  },
  reset: {
    height: "680px",
  },
});
