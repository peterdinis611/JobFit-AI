"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  diffHunks,
  diffText,
  isDiffChange,
  type DiffLine,
  type DiffToken,
} from "@/lib/diff/text-diff";

function Tokens({ tokens, fallback }: { tokens?: DiffToken[]; fallback: string }) {
  if (!tokens?.length) return <span>{fallback || " "}</span>;
  return (
    <>
      {tokens.map((token, index) => (
        <span key={`${token.kind}-${index}`} className={`diff-token diff-token-${token.kind}`}>
          {token.text}
        </span>
      ))}
    </>
  );
}

function LineNumber({ value }: { value: number | null }) {
  return <span className="diff-gutter num">{value ?? ""}</span>;
}

function rowClass(line: DiffLine, active: boolean) {
  const parts = ["diff-row"];
  if (line.moved) parts.push("diff-row-move");
  else if (line.whitespace && line.kind === "equal") parts.push("diff-row-space");
  else if (line.kind === "equal") parts.push("diff-row-equal");
  else if (line.kind === "delete" || line.kind === "replace") parts.push("diff-row-delete");
  else parts.push("diff-row-insert");
  if (active) parts.push("diff-row-active");
  return parts.join(" ");
}

function UnifiedRow({
  line,
  active,
  changeIndex,
}: {
  line: DiffLine;
  active: boolean;
  changeIndex: number | null;
}) {
  const changeProps =
    changeIndex == null
      ? {}
      : { "data-diff-change": String(changeIndex), tabIndex: -1 as const };

  if (line.kind === "equal") {
    return (
      <div className={`${rowClass(line, active)}`} {...changeProps}>
        <LineNumber value={line.leftNumber} />
        <LineNumber value={line.rightNumber} />
        <span className="diff-mark">{line.whitespace ? "~" : " "}</span>
        <span className="diff-copy">{line.left || " "}</span>
      </div>
    );
  }

  if (line.kind === "replace") {
    return (
      <>
        <div className={`diff-row ${line.moved ? "diff-row-move" : "diff-row-delete"} ${active ? "diff-row-active" : ""}`} {...changeProps}>
          <LineNumber value={line.leftNumber} />
          <LineNumber value={null} />
          <span className="diff-mark">{line.whitespace ? "~" : "−"}</span>
          <span className="diff-copy">
            <Tokens tokens={line.leftTokens} fallback={line.left ?? ""} />
          </span>
        </div>
        <div className={`diff-row ${line.moved ? "diff-row-move" : "diff-row-insert"} ${active ? "diff-row-active" : ""}`}>
          <LineNumber value={null} />
          <LineNumber value={line.rightNumber} />
          <span className="diff-mark">{line.whitespace ? "~" : "+"}</span>
          <span className="diff-copy">
            <Tokens tokens={line.rightTokens} fallback={line.right ?? ""} />
          </span>
        </div>
      </>
    );
  }

  const deleted = line.kind === "delete";
  return (
    <div
      className={`diff-row ${line.moved ? "diff-row-move" : deleted ? "diff-row-delete" : "diff-row-insert"} ${active ? "diff-row-active" : ""}`}
      {...changeProps}
    >
      <LineNumber value={deleted ? line.leftNumber : null} />
      <LineNumber value={deleted ? null : line.rightNumber} />
      <span className="diff-mark">{line.moved ? "↕" : deleted ? "−" : "+"}</span>
      <span className="diff-copy">{(deleted ? line.left : line.right) || " "}</span>
    </div>
  );
}

function SplitRow({
  line,
  active,
  changeIndex,
}: {
  line: DiffLine;
  active: boolean;
  changeIndex: number | null;
}) {
  const changeProps =
    changeIndex == null
      ? {}
      : { "data-diff-change": String(changeIndex), tabIndex: -1 as const };
  const leftTone =
    line.kind === "insert"
      ? "diff-row-empty"
      : line.moved
        ? "diff-row-move"
        : line.kind === "equal"
          ? line.whitespace
            ? "diff-row-space"
            : "diff-row-equal"
          : "diff-row-delete";
  const rightTone =
    line.kind === "delete"
      ? "diff-row-empty"
      : line.moved
        ? "diff-row-move"
        : line.kind === "equal"
          ? line.whitespace
            ? "diff-row-space"
            : "diff-row-equal"
          : "diff-row-insert";

  return (
    <div className="diff-split" {...changeProps}>
      <div className={`diff-row ${leftTone} ${active ? "diff-row-active" : ""}`}>
        <LineNumber value={line.leftNumber} />
        <span className="diff-copy">
          {line.kind === "replace" ? (
            <Tokens tokens={line.leftTokens} fallback={line.left ?? ""} />
          ) : (
            line.left || " "
          )}
        </span>
      </div>
      <div className={`diff-row ${rightTone} ${active ? "diff-row-active" : ""}`}>
        <LineNumber value={line.rightNumber} />
        <span className="diff-copy">
          {line.kind === "replace" ? (
            <Tokens tokens={line.rightTokens} fallback={line.right ?? ""} />
          ) : (
            line.right || " "
          )}
        </span>
      </div>
    </div>
  );
}

function formatGap(count: number) {
  return count === 1 ? "1 unchanged line" : `${count} unchanged lines`;
}

export function TextDiffView({
  leftLabel,
  rightLabel,
  leftText,
  rightText,
}: {
  leftLabel: string;
  rightLabel: string;
  leftText: string;
  rightText: string;
}) {
  const uid = useId();
  const shellRef = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(true);
  const narrow = useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(max-width: 720px)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(max-width: 720px)").matches,
    () => false,
  );
  const splitView = split && !narrow;
  const [showUnchanged, setShowUnchanged] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [expandedGaps, setExpandedGaps] = useState<number[]>([]);
  const [activeChange, setActiveChange] = useState(0);

  const diff = useMemo(
    () => diffText(leftText, rightText, { ignoreWhitespace, ignoreCase }),
    [leftText, rightText, ignoreWhitespace, ignoreCase],
  );
  const blocks = useMemo(() => diffHunks(diff.lines), [diff.lines]);
  const changeIndex = useMemo(() => {
    const map = new Map<DiffLine, number>();
    let next = 0;
    for (const line of diff.lines) {
      if (isDiffChange(line)) {
        map.set(line, next);
        next += 1;
      }
    }
    return map;
  }, [diff.lines]);
  const changes = changeIndex.size;
  const identical =
    diff.added === 0 && diff.removed === 0 && diff.moved === 0 && !diff.lines.some((line) => line.whitespace);
  const sourceKey = `${ignoreWhitespace}:${ignoreCase}:${leftText}\u0000${rightText}`;
  const [seenKey, setSeenKey] = useState(sourceKey);
  if (seenKey !== sourceKey) {
    setSeenKey(sourceKey);
    setActiveChange(0);
    setExpandedGaps([]);
  }

  function jump(next: number) {
    if (changes === 0) return;
    const index = (next + changes) % changes;
    setActiveChange(index);
    const node = shellRef.current?.querySelector(`[data-diff-change="${index}"]`);
    node?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "n" || event.key === "j") {
      event.preventDefault();
      jump(activeChange + 1);
    }
    if (event.key === "p" || event.key === "k") {
      event.preventDefault();
      jump(activeChange - 1);
    }
  }

  function renderLine(line: DiffLine, key: string) {
    const index = changeIndex.get(line) ?? null;
    const active = index === activeChange;
    return splitView ? (
      <SplitRow key={key} line={line} active={active} changeIndex={index} />
    ) : (
      <UnifiedRow key={key} line={line} active={active} changeIndex={index} />
    );
  }

  return (
    <div
      ref={shellRef}
      className="diff-shell"
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label={`${leftLabel} compared with ${rightLabel}`}
    >
      <div className="diff-toolbar">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{leftLabel}</Badge>
          <span className="text-xs text-muted-foreground">compared with</span>
          <Badge>{rightLabel}</Badge>
          <span className="num text-sm text-muted-foreground">
            {diff.similarity}% similar · +{diff.added} / −{diff.removed}
            {diff.moved ? ` / ${diff.moved} moved` : ""}
            {diff.replaced ? ` / ${diff.replaced} rewritten` : ""}
          </span>
        </div>
        <div className="diff-stats" aria-hidden="true">
          <span className="diff-stats-fill" style={{ width: `${Math.max(diff.similarity, 2)}%` }} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ToggleGroup
            type="single"
            value={splitView ? "split" : "unified"}
            onValueChange={(value) => {
              if (value) setSplit(value === "split");
            }}
            variant="outline"
            size="sm"
            aria-label="Diff layout"
          >
            <ToggleGroupItem value="split" disabled={narrow}>
              Split
            </ToggleGroupItem>
            <ToggleGroupItem value="unified">Unified</ToggleGroupItem>
          </ToggleGroup>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              className="h-8 px-2.5"
              onClick={() => jump(activeChange - 1)}
              disabled={changes === 0}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-8 px-2.5"
              onClick={() => jump(activeChange + 1)}
              disabled={changes === 0}
            >
              Next
            </Button>
            <span className="num px-1 text-xs text-muted-foreground">
              {changes === 0 ? "0 / 0" : `${activeChange + 1} / ${changes}`}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Checkbox
              id={`${uid}-unchanged`}
              checked={showUnchanged}
              onCheckedChange={(value) => setShowUnchanged(value === true)}
            />
            <Label htmlFor={`${uid}-unchanged`} className="text-sm font-normal">
              Show full texts
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id={`${uid}-space`}
              checked={ignoreWhitespace}
              onCheckedChange={(value) => setIgnoreWhitespace(value === true)}
            />
            <Label htmlFor={`${uid}-space`} className="text-sm font-normal">
              Ignore spacing
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id={`${uid}-case`}
              checked={ignoreCase}
              onCheckedChange={(value) => setIgnoreCase(value === true)}
            />
            <Label htmlFor={`${uid}-case`} className="text-sm font-normal">
              Ignore case
            </Label>
          </div>
          <p className="text-xs text-muted-foreground">
            {diff.wordsAdded} words added · {diff.wordsRemoved} words removed · n/p jumps
          </p>
        </div>
      </div>
      {identical ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          The two texts match line for line.
        </p>
      ) : (
        <ScrollArea className="h-[28rem]">
          <div className="diff-body">
            {splitView ? (
              <div className="diff-split-head">
                <p>{leftLabel}</p>
                <p>{rightLabel}</p>
              </div>
            ) : null}
            {showUnchanged
              ? diff.lines.map((line, index) => renderLine(line, `${line.kind}-${index}`))
              : blocks.map((block) => {
                  if (block.type === "gap" && !expandedGaps.includes(block.id)) {
                    return (
                      <button
                        key={`gap-${block.id}`}
                        type="button"
                        className="diff-gap"
                        onClick={() => setExpandedGaps((current) => [...current, block.id])}
                      >
                        {formatGap(block.count)}
                      </button>
                    );
                  }
                  return block.lines.map((line, index) =>
                    renderLine(line, `${block.id}-${line.kind}-${index}`),
                  );
                })}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
