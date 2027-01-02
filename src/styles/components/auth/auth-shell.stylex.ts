import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  main: {
    position: "relative",
    display: "grid",
    minHeight: "100svh",
    backgroundColor: color.background,
    color: color.foreground,
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "minmax(0, 1.05fr) minmax(0, 0.95fr)",
    },
  },
  panel: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    paddingInline: "1.25rem",
    paddingBlock: "2.5rem",
  },
  theme: {
    position: "absolute",
    top: "1.25rem",
    right: "1.25rem",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: "1rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.5rem",
    boxShadow: "0 18px 40px color-mix(in srgb, var(--foreground) 8%, transparent)",
  },
  brand: {
    display: {
      default: "block",
      "@media (min-width: 1024px)": "none",
    },
  },
  title: {
    marginTop: {
      default: "1rem",
      "@media (min-width: 1024px)": 0,
    },
    fontSize: "1.5rem",
    letterSpacing: "-0.04em",
  },
  description: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  body: {
    marginTop: "1.5rem",
    display: "grid",
    gap: "1rem",
  },
  footer: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});
