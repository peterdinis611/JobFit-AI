import * as stylex from "@stylexjs/stylex";

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(18px)" },
  to: { opacity: 1, transform: "none" },
});

export const motion = stylex.create({
  enter: {
    animationName: rise,
    animationDuration: "0.75s",
    animationTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
    animationFillMode: "both",
    "@media (prefers-reduced-motion: reduce)": {
      animationName: "none",
    },
  },
  enter2: { animationDelay: "80ms" },
  enter3: { animationDelay: "140ms" },
  enter4: { animationDelay: "210ms" },
  enter5: { animationDelay: "280ms" },
  enter6: { animationDelay: "350ms" },
});
