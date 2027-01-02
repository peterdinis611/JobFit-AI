import type { CSSProperties } from "react";
import { Progress } from "@/components/ui/progress";
import { scoreVerdict } from "@/lib/match/score";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/analysis/score-meter.stylex";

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
