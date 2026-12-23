"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { diffText, type DiffLine, type DiffToken } from "@/lib/diff/text-diff";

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

function UnifiedRow({ line }: { line: DiffLine }) {
  if (line.kind === "equal") {
    return (
      <div className="diff-row diff-row-equal">
        <LineNumber value={line.leftNumber} />
        <LineNumber value={line.rightNumber} />
        <span className="diff-mark"> </span>
        <span className="diff-copy">{line.left || " "}</span>
      </div>
    );
  }

  if (line.kind === "replace") {
    return (
      <>
        <div className="diff-row diff-row-delete">
          <LineNumber value={line.leftNumber} />
          <LineNumber value={null} />
          <span className="diff-mark">−</span>
          <span className="diff-copy">
            <Tokens tokens={line.leftTokens} fallback={line.left ?? ""} />
          </span>
        </div>
        <div className="diff-row diff-row-insert">
          <LineNumber value={null} />
          <LineNumber value={line.rightNumber} />
          <span className="diff-mark">+</span>
          <span className="diff-copy">
            <Tokens tokens={line.rightTokens} fallback={line.right ?? ""} />
          </span>
        </div>
      </>
    );
  }

  const deleted = line.kind === "delete";
  return (
    <div className={`diff-row ${deleted ? "diff-row-delete" : "diff-row-insert"}`}>
      <LineNumber value={deleted ? line.leftNumber : null} />
      <LineNumber value={deleted ? null : line.rightNumber} />
      <span className="diff-mark">{deleted ? "−" : "+"}</span>
      <span className="diff-copy">{(deleted ? line.left : line.right) || " "}</span>
    </div>
  );
}

function SplitRow({ line }: { line: DiffLine }) {
  return (
    <div className="diff-split">
      <div
        className={`diff-row ${
          line.kind === "insert" ? "diff-row-empty" : line.kind === "equal" ? "diff-row-equal" : "diff-row-delete"
        }`}
      >
        <LineNumber value={line.leftNumber} />
        <span className="diff-copy">
          {line.kind === "replace" ? (
            <Tokens tokens={line.leftTokens} fallback={line.left ?? ""} />
          ) : (
            line.left || " "
          )}
        </span>
      </div>
      <div
        className={`diff-row ${
          line.kind === "delete" ? "diff-row-empty" : line.kind === "equal" ? "diff-row-equal" : "diff-row-insert"
        }`}
      >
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
  const [split, setSplit] = useState(true);
  const [showUnchanged, setShowUnchanged] = useState(false);
  const diff = useMemo(() => diffText(leftText, rightText), [leftText, rightText]);
  const visible = showUnchanged
    ? diff.lines
    : diff.lines.filter((line) => line.kind !== "equal");
  const identical = diff.added === 0 && diff.removed === 0;

  return (
    <div className="diff-shell">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{leftLabel}</Badge>
          <span className="text-xs text-muted-foreground">compared with</span>
          <Badge>{rightLabel}</Badge>
          <span className="num text-sm text-muted-foreground">
            +{diff.added} / −{diff.removed} / {diff.unchanged} same
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              id="diff-split"
              checked={split}
              onCheckedChange={setSplit}
              size="sm"
            />
            <Label htmlFor="diff-split" className="text-sm font-normal">
              Split view
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="diff-unchanged"
              checked={showUnchanged}
              onCheckedChange={(value) => setShowUnchanged(value === true)}
            />
            <Label htmlFor="diff-unchanged" className="text-sm font-normal">
              Show unchanged lines
            </Label>
          </div>
        </div>
      </div>
      {identical ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          The two texts match line for line.
        </p>
      ) : visible.length === 0 ? (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          Only unchanged lines remain. Turn on unchanged lines to read the full texts.
        </p>
      ) : (
        <ScrollArea className="h-[28rem]">
          <div className="diff-body">
            {split ? (
              <div className="diff-split-head">
                <p>{leftLabel}</p>
                <p>{rightLabel}</p>
              </div>
            ) : null}
            {visible.map((line, index) =>
              split ? (
                <SplitRow key={`${line.kind}-${index}`} line={line} />
              ) : (
                <UnifiedRow key={`${line.kind}-${index}`} line={line} />
              ),
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
