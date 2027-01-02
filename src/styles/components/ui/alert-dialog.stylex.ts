import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 50,
    backgroundColor: "rgb(0 0 0 / 0.1)",
  },
  content: {
    position: "fixed",
    top: "50%",
    left: "50%",
    zIndex: 50,
    display: "grid",
    width: "100%",
    maxWidth: {
      default: "20rem",
      "@media (min-width: 640px)": "24rem",
    },
    transform: "translate(-50%, -50%)",
    gap: "1rem",
    borderRadius: radius.xl,
    backgroundColor: color.popover,
    padding: "1rem",
    color: color.popoverForeground,
    boxShadow: "0 0 0 1px color-mix(in srgb, var(--foreground) 10%, transparent)",
    outline: "none",
  },
  header: {
    display: "grid",
    gap: "0.375rem",
    textAlign: {
      default: "center",
      "@media (min-width: 640px)": "left",
    },
  },
  footer: {
    marginInline: "-1rem",
    marginBottom: "-1rem",
    display: "flex",
    flexDirection: {
      default: "column-reverse",
      "@media (min-width: 640px)": "row",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 640px)": "flex-end",
    },
    gap: "0.5rem",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    backgroundColor: "color-mix(in srgb, var(--muted) 50%, transparent)",
    padding: "1rem",
  },
  media: {
    marginBottom: "0.5rem",
    display: "inline-flex",
    width: "2.5rem",
    height: "2.5rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.375rem",
    backgroundColor: color.muted,
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "1rem",
    fontWeight: 500,
  },
  description: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});
