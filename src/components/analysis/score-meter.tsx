import { Progress } from "@/components/ui/progress";
import { scoreVerdict } from "@/lib/match/score";

const tones = {
  fit: "[&_[data-slot=progress-indicator]]:bg-[var(--fit)]",
  partial: "[&_[data-slot=progress-indicator]]:bg-[var(--partial)]",
  miss: "[&_[data-slot=progress-indicator]]:bg-destructive",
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
  return (
    <div className={`grid gap-1 ${className ?? ""}`}>
      {showValue ? <span className="num text-right text-sm">{score}</span> : null}
      <Progress
        value={score}
        aria-label={label ?? `Score ${score}`}
        className={`h-1 ${tones[scoreVerdict(score)]}`}
      />
    </div>
  );
}
