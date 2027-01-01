"use client";

import * as stylex from "@stylexjs/stylex";
import { Badge } from "@/components/ui/badge";
import { verdictCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { Verdict } from "@/lib/match/score";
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
  const { dict } = useI18n();
  return (
    <Badge variant="outline" xstyle={tones[verdict]}>
      {verdictCopy(dict, verdict)}
    </Badge>
  );
}
