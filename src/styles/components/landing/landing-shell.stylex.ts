import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const landing = stylex.create({
  home: {
    minHeight: "100svh",
    color: color.foreground,
    backgroundImage:
      "radial-gradient(circle at 12% 8%, color-mix(in srgb, var(--highlight) 26%, var(--paper)) 0, transparent 30%), linear-gradient(180deg, var(--background) 0%, var(--secondary) 100%)",
  },
  skip: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clipPath: "inset(50%)",
    ":focus": {
      position: "fixed",
      zIndex: 50,
      width: "auto",
      height: "auto",
      clipPath: "none",
      margin: 12,
      padding: "8px 12px",
      backgroundColor: color.primary,
      color: color.primaryForeground,
    },
  },
  shell: {
    width: "min(1280px, calc(100% - 24px))",
    margin: "12px auto",
    overflow: "hidden",
    borderRadius: 28,
    backgroundColor: color.paper,
    boxShadow: "0 24px 80px color-mix(in srgb, var(--foreground) 10%, transparent)",
  },
  footer: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 768px)": "row",
    },
    justifyContent: "space-between",
    gap: 8,
    padding: 20,
    "@media (min-width: 900px)": {
      paddingInline: 36,
    },
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    color: color.mutedForeground,
    fontSize: 14,
  },
  footerNav: {
    display: "flex",
    flexWrap: "wrap",
    gap: 14,
  },
  footerLink: {
    color: "inherit",
    textUnderlineOffset: 3,
  },
  legalPage: {
    padding: "36px 20px 48px",
    maxWidth: 720,
    "@media (min-width: 900px)": {
      paddingInline: 36,
    },
  },
  legalKicker: {
    margin: "0 0 8px",
    fontSize: 12,
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    color: color.primary,
  },
  legalTitle: {
    margin: "0 0 20px",
    fontSize: "clamp(2rem, 5vw, 3.2rem)",
    letterSpacing: "-0.05em",
  },
  legalCopy: {
    display: "grid",
    gap: 16,
    fontSize: "1.02rem",
    lineHeight: 1.65,
  },
});
