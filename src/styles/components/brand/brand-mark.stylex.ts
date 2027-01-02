import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  mark: {
    display: "flex",
    alignItems: "center",
    gap: "0.625rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
    textDecoration: "none",
    outline: "none",
  },
  app: {
    color: color.primary,
  },
  inverse: {
    color: "#fff",
  },
  badge: {
    display: "grid",
    width: "2rem",
    height: "2rem",
    placeItems: "center",
    borderRadius: "0.75rem",
    fontSize: 12,
    fontWeight: 600,
  },
  badgeApp: {
    backgroundColor: color.primary,
    color: color.primaryForeground,
  },
  badgeInverse: {
    backgroundColor: color.primaryForeground,
    color: color.primary,
  },
});
