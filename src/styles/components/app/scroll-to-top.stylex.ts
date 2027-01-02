import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  button: {
    position: "fixed",
    right: {
      default: "1rem",
      "@media (min-width: 768px)": "1.5rem",
    },
    bottom: {
      default: "1rem",
      "@media (min-width: 768px)": "1.5rem",
    },
    zIndex: 40,
    width: "2.75rem",
    height: "2.75rem",
    borderRadius: 9999,
    borderColor: {
      default: color.border,
      ":hover": color.primary,
    },
    backgroundColor: {
      default: "color-mix(in srgb, var(--card) 95%, transparent)",
      ":hover": color.primary,
    },
    color: {
      default: color.foreground,
      ":hover": color.primaryForeground,
    },
    boxShadow: "0 12px 28px color-mix(in srgb, var(--foreground) 14%, transparent)",
    backdropFilter: "blur(12px)",
  },
});
