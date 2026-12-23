import { Progress } from "@/components/ui/progress";

export function ScoreMeter({
  score,
  className,
}: {
  score: number;
  className?: string;
}) {
  return (
    <div className={`grid gap-1 ${className ?? ""}`}>
      <span className="num text-right text-sm">{score}</span>
      <Progress value={score} aria-label={`Score ${score}`} className="h-1" />
    </div>
  );
}