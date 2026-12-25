import { Badge } from "@/components/ui/badge";
import { verdictLabel, type Verdict } from "@/lib/match/score";
import { cn } from "cn";

const tones: Record<Verdict, string> = {
  fit: "border-transparent bg-[color-mix(in_srgb,var(--fit)_16%,var(--card))] text-[var(--fit)]",
  partial:
    "border-transparent bg-[color-mix(in_srgb,var(--partial)_16%,var(--card))] text-[var(--partial)]",
  miss: "border-transparent bg-[color-mix(in_srgb,var(--destructive)_14%,var(--card))] text-destructive",
};

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return (
    <Badge variant="outline" className={cn(tones[verdict])}>
      {verdictLabel(verdict)}
    </Badge>
  );
}
