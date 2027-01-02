import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  content: {
    zIndex: 50,
    display: "flex",
    width: "18rem",
    flexDirection: "column",
    gap: "0.625rem",
    borderRadius: "0.5rem",
    backgroundColor: color.popover,
    padding: "0.625rem",
    fontSize: "0.875rem",
    color: color.popoverForeground,
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
    outline: "none",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "0.125rem",
    fontSize: "0.875rem",
  },
  title: { fontWeight: 500 },
  description: { color: color.mutedForeground },
});
