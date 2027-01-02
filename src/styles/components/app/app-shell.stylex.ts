import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  navHint: {
    marginLeft: "auto",
    width: "0.375rem",
    height: "0.375rem",
    borderRadius: 999,
    backgroundColor: color.primary,
    transitionProperty: "opacity",
  },
  navHintOn: {
    opacity: 1,
  },
  navHintOff: {
    opacity: 0,
  },
  navButton: {
    height: "2.5rem",
    borderRadius: radius.xl,
  },
  header: {
    position: "sticky",
    top: 0,
    zIndex: 20,
    display: "flex",
    height: "3.5rem",
    alignItems: "center",
    gap: "0.5rem",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    backgroundColor: "color-mix(in srgb, var(--background) 85%, transparent)",
    paddingInline: {
      default: "1rem",
      "@media (min-width: 768px)": "1.5rem",
    },
    backdropFilter: "blur(12px)",
  },
  menuTrigger: {
    display: {
      default: "inline-flex",
      "@media (min-width: 768px)": "none",
    },
  },
  headerTitle: {
    fontSize: "0.875rem",
    fontWeight: 500,
  },
  headerLoading: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    color: color.mutedForeground,
    fontSize: "0.8125rem",
  },
  headerActions: {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  shortcuts: {
    display: {
      default: "none",
      "@media (min-width: 640px)": "inline-flex",
    },
    height: "2.25rem",
    gap: "0.5rem",
    paddingInline: "0.5rem",
    color: color.mutedForeground,
  },
  main: {
    marginInline: "auto",
    width: "100%",
    maxWidth: "72rem",
    flex: 1,
    paddingInline: {
      default: "1rem",
      "@media (min-width: 768px)": "2rem",
    },
    paddingBlock: {
      default: "1.5rem",
      "@media (min-width: 768px)": "2rem",
    },
    outline: "none",
  },
  sidebar: {
    borderRightWidth: 1,
    borderRightStyle: "solid",
    borderRightColor: color.sidebarBorder,
  },
  sidebarHeader: {
    gap: "0.75rem",
    paddingInline: "0.75rem",
    paddingBlock: "1rem",
  },
  brand: {
    paddingInline: "0.25rem",
  },
  sidebarFooter: {
    gap: "0.75rem",
  },
  inset: {
    backgroundColor: color.background,
  },
  spinner: {
    color: color.primary,
  },
});
