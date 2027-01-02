import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  scope: {
    position: "relative",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 70,
    display: "grid",
    placeItems: "center",
    padding: 24,
    pointerEvents: "none",
    backgroundColor: "color-mix(in srgb, var(--background) 72%, transparent)",
    backgroundImage:
      "radial-gradient(circle at 20% 10%, color-mix(in srgb, var(--primary) 18%, transparent), transparent 42%)",
    backdropFilter: "blur(10px)",
  },
  overlayBlocked: {
    backgroundImage:
      "radial-gradient(circle at 80% 0%, color-mix(in srgb, var(--destructive) 16%, transparent), transparent 46%)",
  },
  sheet: {
    position: "relative",
    display: "grid",
    justifyItems: "center",
    gap: 10,
    width: "min(420px, 100%)",
    padding: "42px 28px 34px",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "color-mix(in srgb, var(--primary) 35%, var(--border))",
    borderRadius: radius.xxl,
    backgroundColor: "color-mix(in srgb, var(--card) 92%, transparent)",
    boxShadow: "0 28px 80px color-mix(in srgb, var(--primary) 16%, transparent)",
    textAlign: "center",
  },
  sheetBlocked: {
    borderColor: "color-mix(in srgb, var(--destructive) 40%, var(--border))",
    boxShadow: "0 28px 80px color-mix(in srgb, var(--destructive) 14%, transparent)",
  },
  icon: {
    display: "grid",
    width: 56,
    height: 56,
    placeItems: "center",
    borderRadius: radius.xl,
    backgroundColor: "color-mix(in srgb, var(--primary) 12%, var(--card))",
    color: color.primary,
  },
  iconBlocked: {
    backgroundColor: "color-mix(in srgb, var(--destructive) 12%, var(--card))",
    color: color.destructive,
  },
  iconSvg: {
    width: 26,
    height: 26,
  },
  title: {
    margin: 0,
    fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
    fontWeight: 650,
    letterSpacing: "-0.06em",
    lineHeight: 0.95,
  },
  hint: {
    margin: 0,
    maxWidth: "28ch",
    color: color.mutedForeground,
    fontSize: 14,
    lineHeight: 1.45,
  },
});
