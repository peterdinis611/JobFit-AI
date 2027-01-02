import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  kbd: {
    pointerEvents: "none",
    display: "inline-flex",
    height: "1.25rem",
    width: "fit-content",
    minWidth: "1.25rem",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.25rem",
    borderRadius: "0.125rem",
    backgroundColor: color.muted,
    paddingInline: "0.25rem",
    fontFamily: "var(--font-sans)",
    fontSize: "0.75rem",
    fontWeight: 500,
    color: color.mutedForeground,
    userSelect: "none",
  },
  group: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.25rem",
  },
});
