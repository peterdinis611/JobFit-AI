import type { CSSProperties } from "react";
import * as stylex from "@stylexjs/stylex";
import { Progress } from "@/components/ui/progress";
import { scoreVerdict } from "@/lib/match/score";
import { sx } from "@/lib/sx";

const styles = stylex.create({
  wrap: {
    display: "grid",
    gap: "0.25rem",
  },
  value: {
    textAlign: "right",
    fontSize: "0.875rem",
  },
  bar: {
    height: "0.25rem",
  },
});

const fill = {
  fit: "var(--fit)",
  partial: "var(--partial)",
  miss: "var(--destructive)",
} as const;

export function ScoreMeter({
  score,
  className,
  showValue = true,
  label,
}: {
  score: number;
  className?: string;
  showValue?: boolean;
  label?: string;
}) {
  const verdict = scoreVerdict(score);
  return (
    <div {...sx(className, styles.wrap)}>
      {showValue ? <span {...sx("num", styles.value)}>{score}</span> : null}
      <Progress
        value={score}
        aria-label={label ?? `Score ${score}`}
        xstyle={styles.bar}
        style={{ "--primary": fill[verdict] } as CSSProperties}
      />
    </div>
  );
}
