import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  signOut: {
    height: "2.25rem",
    width: "100%",
    justifyContent: "flex-start",
    gap: "0.5rem",
    paddingInline: "0.5rem",
    color: {
      default: color.sidebarForeground,
      ":hover": color.sidebarAccentForeground,
    },
    backgroundColor: {
      default: "transparent",
      ":hover": color.sidebarAccent,
    },
  },
});
