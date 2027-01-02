import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  header: {
    position: "relative",
    zIndex: 30,
  },
  bar: {
    marginInline: "auto",
    display: "flex",
    maxWidth: "1240px",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    paddingInline: {
      default: "1.25rem",
      "@media (min-width: 768px)": "2rem",
    },
    paddingBlock: "1.25rem",
  },
  shrink: {
    flexShrink: 0,
  },
  nav: {
    display: {
      default: "none",
      "@media (min-width: 768px)": "flex",
    },
    alignItems: "center",
    gap: "2rem",
    fontSize: "15px",
    color: color.foreground,
  },
  navLink: {
    textDecoration: "none",
    color: {
      default: "inherit",
      ":hover": color.primary,
    },
    transitionProperty: "color",
    transitionDuration: "150ms",
    outline: "none",
    ":focus-visible": {
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 40%, transparent)",
    },
  },
  actions: {
    display: "flex",
    flexShrink: 0,
    alignItems: "center",
    gap: "0.5rem",
  },
  theme: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    color: color.foreground,
  },
  account: {
    display: {
      default: "none",
      "@media (min-width: 768px)": "inline-flex",
    },
    height: "2.75rem",
    alignItems: "center",
    borderRadius: radius.xl,
    backgroundColor: {
      default: color.primary,
      ":hover": "var(--primary-deep)",
    },
    paddingInline: "1.25rem",
    fontSize: "15px",
    fontWeight: 500,
    color: color.primaryForeground,
    textDecoration: "none",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    outline: "none",
    ":focus-visible": {
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 40%, transparent)",
    },
  },
  menuBtn: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    color: color.foreground,
    display: {
      default: "inline-flex",
      "@media (min-width: 768px)": "none",
    },
  },
  sheet: {
    width: "100%",
    maxWidth: {
      default: "none",
      "@media (min-width: 640px)": "28rem",
    },
    gap: 0,
    borderWidth: 0,
    backgroundColor: color.paper,
    padding: 0,
    color: color.foreground,
    borderLeftWidth: {
      default: 0,
      "@media (min-width: 640px)": 1,
    },
    borderLeftStyle: "solid",
    borderLeftColor: {
      default: "transparent",
      "@media (min-width: 640px)": color.border,
    },
  },
  menuHeadRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "1rem",
  },
  close: {
    borderRadius: radius.xl,
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
});
