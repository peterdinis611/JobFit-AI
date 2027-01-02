import * as stylex from "@stylexjs/stylex";

import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  tall: {
    height: "2.5rem",
  },
  quiet: {
    height: "2.15rem",
    paddingInline: "0.7rem",
    color: color.mutedForeground,
    ":hover": {
      backgroundColor: "color-mix(in srgb, var(--destructive) 12%, var(--card))",
      color: color.destructive,
    },
  },
});
