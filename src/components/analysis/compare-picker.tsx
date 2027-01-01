"use client";

import { useRouter } from "next/navigation";
import * as stylex from "@stylexjs/stylex";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AnalysisSummary } from "@/lib/workspace";
import { useI18n } from "@/lib/i18n/provider";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  form: {
    display: "grid",
    gap: "0.75rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "1fr 1fr auto",
    },
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  trigger: {
    height: "2.75rem",
    width: "100%",
    borderRadius: radius.xl,
    backgroundColor: color.card,
  },
  content: {
    width: "var(--radix-select-trigger-width)",
  },
  swapWrap: {
    display: "flex",
    alignItems: "flex-end",
  },
  swap: {
    height: "2.75rem",
  },
});

function openingLabel(item: AnalysisSummary, dict: Dictionary) {
  const title = item.jobTitle || dict.compare.jobOpening;
  return item.company ? `${title} · ${item.company}` : title;
}

export function ComparePicker({
  analyses,
  leftId,
  rightId,
}: {
  analyses: AnalysisSummary[];
  leftId: string;
  rightId: string;
}) {
  const router = useRouter();
  const { dict } = useI18n();

  function go(nextLeft: string, nextRight: string) {
    const params = new URLSearchParams({ left: nextLeft, right: nextRight });
    const href = `/analyses/compare?${params.toString()}`;
    router.prefetch(href, { kind: "full" });
    router.push(href);
  }

  function swap() {
    go(rightId, leftId);
  }

  return (
    <div {...stylex.props(styles.form)}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="compare-left">{dict.extra.leftOpening}</Label>
        <Select value={leftId} onValueChange={(value) => go(value, rightId === value ? leftId : rightId)}>
          <SelectTrigger id="compare-left" xstyle={styles.trigger}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start" xstyle={styles.content}>
            {analyses.map((item) => (
              <SelectItem key={item.id} value={item.id} disabled={item.id === rightId}>
                {openingLabel(item, dict)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="compare-right">{dict.extra.rightOpening}</Label>
        <Select value={rightId} onValueChange={(value) => go(leftId === value ? rightId : leftId, value)}>
          <SelectTrigger id="compare-right" xstyle={styles.trigger}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start" xstyle={styles.content}>
            {analyses.map((item) => (
              <SelectItem key={item.id} value={item.id} disabled={item.id === leftId}>
                {openingLabel(item, dict)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div {...stylex.props(styles.swapWrap)}>
        <Button type="button" variant="outline" xstyle={styles.swap} onClick={swap}>
          {dict.extra.swap}
        </Button>
      </div>
    </div>
  );
}
