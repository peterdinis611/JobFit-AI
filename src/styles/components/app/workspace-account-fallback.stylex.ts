import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  avatarFallback: {
    backgroundColor: color.sidebarPrimary,
    fontSize: "0.75rem",
    fontWeight: 700,
    color: color.sidebarPrimaryForeground,
  },
});
