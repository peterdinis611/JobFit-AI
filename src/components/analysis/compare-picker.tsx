"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as stylex from "@stylexjs/stylex";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { styles } from "@/styles/components/analysis/compare-picker.stylex";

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
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebouncedValue(query, { wait: 180 });
  const visible = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    if (!needle) return analyses;
    return analyses.filter((item) => {
      if (item.id === leftId || item.id === rightId) return true;
      return `${item.jobTitle} ${item.company} ${item.headline}`.toLowerCase().includes(needle);
    });
  }, [analyses, debouncedQuery, leftId, rightId]);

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
      <div {...stylex.props(styles.search)}>
        <Label htmlFor="compare-search">{dict.extra.searchCompare}</Label>
        <Input
          id="compare-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={dict.extra.searchCompare}
          aria-label={dict.extra.searchCompareAria}
          xstyle={styles.trigger}
        />
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="compare-left">{dict.extra.leftOpening}</Label>
        <Select value={leftId} onValueChange={(value) => go(value, rightId === value ? leftId : rightId)}>
          <SelectTrigger id="compare-left" xstyle={styles.trigger}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start" xstyle={styles.content}>
            {visible.map((item) => (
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
            {visible.map((item) => (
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
