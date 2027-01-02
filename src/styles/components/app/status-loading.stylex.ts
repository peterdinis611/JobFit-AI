import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  screen: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  panel: {
    width: "100%",
    maxWidth: "36rem",
  },
  statusRow: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  label: {
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  ghosts: {
    display: "grid",
    gap: "0.75rem",
  },
});
