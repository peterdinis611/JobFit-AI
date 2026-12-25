"use client";

import { useRouter } from "next/navigation";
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

function openingLabel(item: AnalysisSummary) {
  const title = item.jobTitle || "Job opening";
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
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-5 md:grid-cols-[1fr_1fr_auto]">
      <div className="grid gap-2">
        <Label htmlFor="compare-left">Left opening</Label>
        <Select value={leftId} onValueChange={(value) => go(value, rightId === value ? leftId : rightId)}>
          <SelectTrigger id="compare-left" className="h-11 w-full rounded-xl bg-card dark:bg-input/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start" className="w-(--radix-select-trigger-width)">
            {analyses.map((item) => (
              <SelectItem key={item.id} value={item.id} disabled={item.id === rightId}>
                {openingLabel(item)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="compare-right">Right opening</Label>
        <Select value={rightId} onValueChange={(value) => go(leftId === value ? rightId : leftId, value)}>
          <SelectTrigger id="compare-right" className="h-11 w-full rounded-xl bg-card dark:bg-input/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start" className="w-(--radix-select-trigger-width)">
            {analyses.map((item) => (
              <SelectItem key={item.id} value={item.id} disabled={item.id === leftId}>
                {openingLabel(item)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-end">
        <Button type="button" variant="outline" className="h-11" onClick={swap}>
          Swap
        </Button>
      </div>
    </div>
  );
}
