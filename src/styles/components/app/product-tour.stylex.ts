import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  tourButton: {
    height: "2.25rem",
    gap: "0.5rem",
    paddingInline: "0.5rem",
    color: color.mutedForeground,
  },
  tourLabel: {
    display: {
      default: "none",
      "@media (min-width: 640px)": "inline",
    },
  },
  landingTour: {
    height: "2.75rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    paddingInline: "0.75rem",
    color: color.foreground,
  },
  onboardingTour: {
    height: "2.5rem",
    paddingInline: "0.75rem",
  },
});
