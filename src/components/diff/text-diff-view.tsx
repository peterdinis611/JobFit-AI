"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import * as stylex from "@stylexjs/stylex";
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
import { fill } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  compared: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  stats: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
  },
  navBtn: {
    height: "2rem",
    paddingInline: "0.625rem",
  },
  counter: {
    paddingInline: "0.25rem",
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  checks: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "1rem",
  },
  check: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.875rem",
    fontWeight: 400,
  },
  hint: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  identical: {
    paddingInline: "1rem",
    paddingBlock: "1.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  scroll: {
    height: "28rem",
  },
  toolbarMain: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
  },
});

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

function formatGap(
  count: number,
  dict: { extra: { unchangedLine: string; unchangedLines: string } },
) {
  return count === 1 ? dict.extra.unchangedLine : fill(dict.extra.unchangedLines, { count });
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
  const { dict } = useI18n();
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
      aria-label={fill(dict.extra.comparedAria, { left: leftLabel, right: rightLabel })}
    >
      <div className="diff-toolbar">
        <div {...stylex.props(styles.row)}>
          <Badge variant="outline">{leftLabel}</Badge>
          <span {...stylex.props(styles.compared)}>{dict.extra.comparedWith}</span>
          <Badge>{rightLabel}</Badge>
          <span {...sx("num", styles.stats)}>
            {fill(dict.extra.similar, {
              similarity: diff.similarity,
              added: diff.added,
              removed: diff.removed,
            })}
            {diff.moved ? fill(dict.extra.moved, { count: diff.moved }) : ""}
            {diff.replaced ? fill(dict.extra.rewritten, { count: diff.replaced }) : ""}
          </span>
        </div>
        <div className="diff-stats" aria-hidden="true">
          <span className="diff-stats-fill" style={{ width: `${Math.max(diff.similarity, 2)}%` }} />
        </div>
        <div {...stylex.props(styles.toolbarMain)}>
          <ToggleGroup
            type="single"
            value={splitView ? "split" : "unified"}
            onValueChange={(value) => {
              if (value) setSplit(value === "split");
            }}
            variant="outline"
            size="sm"
            aria-label={dict.extra.diffLayout}
          >
            <ToggleGroupItem value="split" disabled={narrow}>
              {dict.extra.split}
            </ToggleGroupItem>
            <ToggleGroupItem value="unified">{dict.extra.unified}</ToggleGroupItem>
          </ToggleGroup>
          <div {...stylex.props(styles.nav)}>
            <Button
              type="button"
              variant="outline"
              xstyle={styles.navBtn}
              onClick={() => jump(activeChange - 1)}
              disabled={changes === 0}
            >
              {dict.common.previous}
            </Button>
            <Button
              type="button"
              variant="outline"
              xstyle={styles.navBtn}
              onClick={() => jump(activeChange + 1)}
              disabled={changes === 0}
            >
              {dict.common.next}
            </Button>
            <span {...sx("num", styles.counter)}>
              {changes === 0 ? "0 / 0" : `${activeChange + 1} / ${changes}`}
            </span>
          </div>
        </div>
        <div {...stylex.props(styles.checks)}>
          <div {...stylex.props(styles.check)}>
            <Checkbox
              id={`${uid}-unchanged`}
              checked={showUnchanged}
              onCheckedChange={(value) => setShowUnchanged(value === true)}
            />
            <Label htmlFor={`${uid}-unchanged`} xstyle={styles.label}>
              {dict.extra.showFull}
            </Label>
          </div>
          <div {...stylex.props(styles.check)}>
            <Checkbox
              id={`${uid}-space`}
              checked={ignoreWhitespace}
              onCheckedChange={(value) => setIgnoreWhitespace(value === true)}
            />
            <Label htmlFor={`${uid}-space`} xstyle={styles.label}>
              {dict.extra.ignoreSpace}
            </Label>
          </div>
          <div {...stylex.props(styles.check)}>
            <Checkbox
              id={`${uid}-case`}
              checked={ignoreCase}
              onCheckedChange={(value) => setIgnoreCase(value === true)}
            />
            <Label htmlFor={`${uid}-case`} xstyle={styles.label}>
              {dict.extra.ignoreCase}
            </Label>
          </div>
          <p {...stylex.props(styles.hint)}>
            {fill(dict.extra.wordStats, { added: diff.wordsAdded, removed: diff.wordsRemoved })}
          </p>
        </div>
      </div>
      {identical ? (
        <p {...stylex.props(styles.identical)}>
          {dict.extra.textsMatch}
        </p>
      ) : (
        <ScrollArea xstyle={styles.scroll}>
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
                        {formatGap(block.count, dict)}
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
