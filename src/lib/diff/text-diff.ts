import { diffSequence, type SequenceChange } from "@/lib/diff/sequence";

export type DiffToken = {
  kind: "equal" | "insert" | "delete";
  text: string;
};

export type DiffLineKind = "equal" | "insert" | "delete" | "replace";

export type DiffLine = {
  kind: DiffLineKind;
  left: string | null;
  right: string | null;
  leftNumber: number | null;
  rightNumber: number | null;
  leftTokens?: DiffToken[];
  rightTokens?: DiffToken[];
  moved?: boolean;
  whitespace?: boolean;
};

export type DiffOptions = {
  ignoreWhitespace?: boolean;
  ignoreCase?: boolean;
};

export type TextDiff = {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
  moved: number;
  replaced: number;
  wordsAdded: number;
  wordsRemoved: number;
  similarity: number;
};

export type DiffHunkGap = {
  type: "gap";
  id: number;
  count: number;
  lines: DiffLine[];
};

export type DiffHunkBlock = {
  type: "hunk";
  id: number;
  lines: DiffLine[];
};

export type DiffBlock = DiffHunkGap | DiffHunkBlock;

const PAIR_THRESHOLD = 0.34;
const HUNK_CONTEXT = 2;

function splitLines(value: string) {
  if (!value) return [];
  return value.replace(/\r\n/g, "\n").split("\n");
}

function tokenize(value: string) {
  return value.match(/\S+|\s+/g) ?? [value];
}

function wordsOf(value: string) {
  return value.toLowerCase().match(/[a-z0-9+.#/-]+/gi) ?? [];
}

function countWords(value: string | null) {
  if (!value) return 0;
  return wordsOf(value).length;
}

export function lineKey(value: string, options: DiffOptions = {}) {
  let text = value;
  if (options.ignoreWhitespace) text = text.trim().replace(/\s+/g, " ");
  if (options.ignoreCase) text = text.toLowerCase();
  return text;
}

function tokenKey(value: string, options: DiffOptions = {}) {
  let text = value;
  if (options.ignoreWhitespace && /^\s+$/.test(text)) text = " ";
  if (options.ignoreCase) text = text.toLowerCase();
  return text;
}

export function lineSimilarity(left: string, right: string) {
  const leftWords = wordsOf(left);
  const rightWords = wordsOf(right);
  if (leftWords.length === 0 && rightWords.length === 0) {
    return left.trim() === right.trim() ? 1 : 0;
  }
  const counts = new Map<string, number>();
  for (const word of leftWords) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  let overlap = 0;
  for (const word of rightWords) {
    const available = counts.get(word) ?? 0;
    if (available > 0) {
      overlap += 1;
      counts.set(word, available - 1);
    }
  }
  return (2 * overlap) / (leftWords.length + rightWords.length);
}

function wordDiff(left: string, right: string, options: DiffOptions) {
  const changes = diffSequence(tokenize(left), tokenize(right), (a, b) => {
    return tokenKey(a, options) === tokenKey(b, options);
  });
  const leftTokens: DiffToken[] = [];
  const rightTokens: DiffToken[] = [];
  for (const change of changes) {
    if (change.kind === "equal") {
      leftTokens.push({ kind: "equal", text: change.value });
      rightTokens.push({ kind: "equal", text: change.value });
    } else if (change.kind === "delete") {
      leftTokens.push({ kind: "delete", text: change.value });
    } else {
      rightTokens.push({ kind: "insert", text: change.value });
    }
  }
  return { leftTokens, rightTokens };
}

function pairBlock(deletes: string[], inserts: string[]) {
  const pairedInsert = new Array<number>(deletes.length).fill(-1);
  const used = new Set<number>();
  let lastInsert = -1;

  for (let deleteIndex = 0; deleteIndex < deletes.length; deleteIndex += 1) {
    let best = -1;
    let bestScore = PAIR_THRESHOLD;
    for (let insertIndex = lastInsert + 1; insertIndex < inserts.length; insertIndex += 1) {
      if (used.has(insertIndex)) continue;
      const score = lineSimilarity(deletes[deleteIndex]!, inserts[insertIndex]!);
      if (score > bestScore) {
        best = insertIndex;
        bestScore = score;
      }
    }
    if (best >= 0) {
      pairedInsert[deleteIndex] = best;
      used.add(best);
      lastInsert = best;
    }
  }

  return { pairedInsert, used };
}

function markMoved(lines: DiffLine[], options: DiffOptions) {
  const inserts = new Map<string, number[]>();
  lines.forEach((line, index) => {
    if (line.kind !== "insert" || line.right == null) return;
    const key = lineKey(line.right, options);
    if (!key) return;
    const bucket = inserts.get(key) ?? [];
    bucket.push(index);
    inserts.set(key, bucket);
  });

  let moved = 0;
  for (const line of lines) {
    if (line.kind !== "delete" || line.left == null) continue;
    const key = lineKey(line.left, options);
    const bucket = inserts.get(key);
    const insertIndex = bucket?.shift();
    if (insertIndex == null) continue;
    line.moved = true;
    lines[insertIndex]!.moved = true;
    moved += 1;
  }
  return moved;
}

export function diffText(
  leftText: string,
  rightText: string,
  options: DiffOptions = {},
): TextDiff {
  const left = splitLines(leftText);
  const right = splitLines(rightText);
  const changes = diffSequence(left, right, (a, b) => lineKey(a, options) === lineKey(b, options));
  const lines: DiffLine[] = [];
  let leftNumber = 0;
  let rightNumber = 0;
  let unchanged = 0;

  let index = 0;
  while (index < changes.length) {
    const change = changes[index]!;
    if (change.kind === "equal") {
      leftNumber += 1;
      rightNumber += 1;
      unchanged += 1;
      const rightValue = right[rightNumber - 1] ?? change.value;
      const whitespace = change.value !== rightValue;
      lines.push({
        kind: "equal",
        left: change.value,
        right: rightValue,
        leftNumber,
        rightNumber,
        whitespace,
      });
      index += 1;
      continue;
    }

    const pendingDeletes: SequenceChange<string>[] = [];
    const pendingInserts: SequenceChange<string>[] = [];
    while (index < changes.length && changes[index]!.kind === "delete") {
      pendingDeletes.push(changes[index]!);
      index += 1;
    }
    while (index < changes.length && changes[index]!.kind === "insert") {
      pendingInserts.push(changes[index]!);
      index += 1;
    }

    const deleteValues = pendingDeletes.map((item) => item.value);
    const insertValues = pendingInserts.map((item) => item.value);
    const { pairedInsert, used } = pairBlock(deleteValues, insertValues);
    const emittedInserts = new Set<number>();

    for (let deleteIndex = 0; deleteIndex < deleteValues.length; deleteIndex += 1) {
      const previous = deleteValues[deleteIndex]!;
      const insertIndex = pairedInsert[deleteIndex]!;
      leftNumber += 1;
      if (insertIndex < 0) {
        lines.push({
          kind: "delete",
          left: previous,
          right: null,
          leftNumber,
          rightNumber: null,
        });
        continue;
      }

      for (let extra = 0; extra < insertIndex; extra += 1) {
        if (used.has(extra) || emittedInserts.has(extra)) continue;
        rightNumber += 1;
        emittedInserts.add(extra);
        lines.push({
          kind: "insert",
          left: null,
          right: insertValues[extra]!,
          leftNumber: null,
          rightNumber,
        });
      }

      rightNumber += 1;
      emittedInserts.add(insertIndex);
      const next = insertValues[insertIndex]!;
      const words = wordDiff(previous, next, options);
      const whitespace =
        lineKey(previous, { ignoreWhitespace: true, ignoreCase: options.ignoreCase }) ===
          lineKey(next, { ignoreWhitespace: true, ignoreCase: options.ignoreCase }) &&
        previous !== next;
      lines.push({
        kind: "replace",
        left: previous,
        right: next,
        leftNumber,
        rightNumber,
        leftTokens: words.leftTokens,
        rightTokens: words.rightTokens,
        whitespace,
      });
    }

    for (let extra = 0; extra < insertValues.length; extra += 1) {
      if (emittedInserts.has(extra)) continue;
      rightNumber += 1;
      lines.push({
        kind: "insert",
        left: null,
        right: insertValues[extra]!,
        leftNumber: null,
        rightNumber,
      });
    }
  }

  const moved = markMoved(lines, options);
  let added = 0;
  let removed = 0;
  let replaced = 0;
  let wordsAdded = 0;
  let wordsRemoved = 0;

  for (const line of lines) {
    if (line.kind === "insert" && !line.moved) {
      added += 1;
      wordsAdded += countWords(line.right);
    } else if (line.kind === "delete" && !line.moved) {
      removed += 1;
      wordsRemoved += countWords(line.left);
    } else if (line.kind === "replace") {
      replaced += 1;
      added += 1;
      removed += 1;
      wordsAdded += countWords(
        (line.rightTokens ?? [])
          .filter((token) => token.kind === "insert")
          .map((token) => token.text)
          .join(""),
      );
      wordsRemoved += countWords(
        (line.leftTokens ?? [])
          .filter((token) => token.kind === "delete")
          .map((token) => token.text)
          .join(""),
      );
    }
  }

  const span = Math.max(left.length + right.length, 1);
  const similarity = Math.round(((2 * unchanged) / span) * 1000) / 10;

  return {
    lines,
    added,
    removed,
    unchanged,
    moved,
    replaced,
    wordsAdded,
    wordsRemoved,
    similarity,
  };
}

export function isDiffChange(line: DiffLine) {
  return line.kind !== "equal" || Boolean(line.whitespace);
}

export function diffHunks(lines: DiffLine[], context = HUNK_CONTEXT): DiffBlock[] {
  if (lines.length === 0) return [];
  const changed = lines.map((line) => isDiffChange(line));
  if (!changed.some(Boolean)) {
    return [{ type: "gap", id: 0, count: lines.length, lines }];
  }

  const blocks: DiffBlock[] = [];
  let index = 0;
  let id = 0;

  while (index < lines.length) {
    if (!changed[index]) {
      const start = index;
      while (index < lines.length && !changed[index]) index += 1;
      const slice = lines.slice(start, index);
      const leading = start === 0;
      const trailing = index === lines.length;
      if (slice.length <= context * 2) {
        blocks.push({ type: "hunk", id, lines: slice });
        id += 1;
        continue;
      }
      const head = leading ? [] : slice.slice(0, context);
      const tail = trailing ? [] : slice.slice(-context);
      const middleStart = head.length;
      const middleEnd = slice.length - tail.length;
      const middle = slice.slice(middleStart, middleEnd);
      if (head.length) {
        blocks.push({ type: "hunk", id, lines: head });
        id += 1;
      }
      if (middle.length >= 4) {
        blocks.push({ type: "gap", id, count: middle.length, lines: middle });
        id += 1;
      } else if (middle.length) {
        blocks.push({ type: "hunk", id, lines: middle });
        id += 1;
      }
      if (tail.length) {
        blocks.push({ type: "hunk", id, lines: tail });
        id += 1;
      }
      continue;
    }

    const start = index;
    while (index < lines.length && changed[index]) index += 1;
    blocks.push({ type: "hunk", id, lines: lines.slice(start, index) });
    id += 1;
  }

  return blocks;
}
