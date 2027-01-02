import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  alert: {
    position: "relative",
    display: "grid",
    width: "100%",
    gap: "0.125rem",
    borderRadius: "0.5rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "0.625rem",
    paddingBlock: "0.5rem",
    textAlign: "left",
    fontSize: "0.875rem",
  },
  default: {
    backgroundColor: color.card,
    color: color.cardForeground,
  },
  destructive: {
    backgroundColor: color.card,
    color: color.destructive,
  },
  title: {
    fontWeight: 500,
  },
  description: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  action: {
    position: "absolute",
    top: "0.5rem",
    right: "0.5rem",
  },
});
