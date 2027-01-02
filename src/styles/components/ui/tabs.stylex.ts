import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  tabs: {
    display: "flex",
    gap: "0.5rem",
    flexDirection: "column",
  },
  list: {
    display: "inline-flex",
    width: "fit-content",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.5rem",
    padding: 3,
    color: color.mutedForeground,
    height: "2rem",
  },
  listDefault: {
    backgroundColor: color.muted,
  },
  listLine: {
    gap: "0.25rem",
    backgroundColor: "transparent",
    borderRadius: 0,
  },
  trigger: {
    position: "relative",
    display: "inline-flex",
    height: "calc(100% - 1px)",
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: "0.375rem",
    borderRadius: "0.375rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    paddingInline: "0.375rem",
    paddingBlock: "0.125rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
    color: {
      default: "color-mix(in srgb, var(--foreground) 60%, transparent)",
      ":hover": color.foreground,
    },
    backgroundColor: "transparent",
    outline: "none",
    ":disabled": {
      pointerEvents: "none",
      opacity: 0.5,
    },
  },
  content: {
    flex: 1,
    fontSize: "0.875rem",
    outline: "none",
  },
});
