import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

const slide = stylex.keyframes({
  from: { transform: "translateX(-120%)" },
  to: { transform: "translateX(280%)" },
});

export const styles = stylex.create({
  status: {
    display: "grid",
    gap: "0.7rem",
    padding: "0.9rem 1rem 0.85rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "color-mix(in srgb, var(--primary) 28%, var(--border))",
    borderRadius: radius.xl,
    backgroundColor: color.card,
  },
  compact: {
    marginBottom: "1rem",
    padding: "0.65rem 0.8rem 0.7rem",
    borderRadius: radius.lg,
  },
  head: {
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    alignItems: "start",
    gap: "0.7rem",
  },
  mark: {
    display: "grid",
    width: "2rem",
    height: "2rem",
    placeItems: "center",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "color-mix(in srgb, var(--primary) 30%, var(--border))",
    borderRadius: radius.md,
    backgroundColor: "color-mix(in srgb, var(--primary) 10%, var(--card))",
    color: color.primary,
  },
  copy: {
    display: "grid",
    gap: "0.2rem",
  },
  title: {
    margin: 0,
    fontSize: "0.92rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
    color: color.foreground,
  },
  detail: {
    margin: 0,
    color: color.mutedForeground,
    fontSize: "0.8rem",
    lineHeight: 1.4,
  },
  rail: {
    position: "relative",
    height: "0.35rem",
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: color.muted,
  },
  fill: {
    display: "block",
    width: "38%",
    height: "100%",
    borderRadius: 999,
    backgroundColor: color.primary,
    animationName: slide,
    animationDuration: "1.05s",
    animationTimingFunction: "ease-in-out",
    animationIterationCount: "infinite",
    "@media (prefers-reduced-motion: reduce)": {
      width: "100%",
      animationName: "none",
      opacity: 0.72,
    },
  },
});
