"use client";

import { Badge } from "@/components/ui/badge";
import { verdictCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { Verdict } from "@/lib/match/score";
import { styles } from "@/styles/components/analysis/verdict-badge.stylex";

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
