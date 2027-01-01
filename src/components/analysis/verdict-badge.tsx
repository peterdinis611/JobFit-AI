import * as stylex from "@stylexjs/stylex";
import { Badge } from "@/components/ui/badge";
import { verdictLabel, type Verdict } from "@/lib/match/score";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  fit: {
    borderColor: "transparent",
    backgroundColor: "color-mix(in srgb, var(--fit) 16%, var(--card))",
    color: color.fit,
  },
  partial: {
    borderColor: "transparent",
    backgroundColor: "color-mix(in srgb, var(--partial) 16%, var(--card))",
    color: color.partial,
  },
  miss: {
    borderColor: "transparent",
    backgroundColor: "color-mix(in srgb, var(--destructive) 14%, var(--card))",
    color: color.destructive,
  },
});

const tones = {
  fit: styles.fit,
  partial: styles.partial,
  miss: styles.miss,
} as const;

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return (
    <Badge variant="outline" xstyle={tones[verdict]}>
      {verdictLabel(verdict)}
    </Badge>
  );
}
