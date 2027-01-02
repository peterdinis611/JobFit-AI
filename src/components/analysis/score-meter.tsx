import { Progress } from "@/components/ui/progress";
import { scoreVerdict } from "@/lib/match/score";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/analysis/score-meter.stylex";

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
        indicatorXstyle={
          verdict === "fit"
            ? styles.barFit
            : verdict === "partial"
              ? styles.barPartial
              : styles.barMiss
        }
      />
    </div>
  );
}
