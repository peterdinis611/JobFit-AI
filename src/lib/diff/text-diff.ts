import { diffSequence, type SequenceChange } from "@/lib/diff/sequence";

export type DiffToken = {
  kind: "equal" | "insert" | "delete";
  text: string;
};

export type DiffLine = {
  kind: "equal" | "insert" | "delete" | "replace";
  left: string | null;
  right: string | null;
  leftNumber: number | null;
  rightNumber: number | null;
  leftTokens?: DiffToken[];
  rightTokens?: DiffToken[];
};

export type TextDiff = {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
};

function splitLines(value: string) {
  if (!value) return [];
  return value.replace(/\r\n/g, "\n").split("\n");
}

function tokenize(value: string) {
  return value.match(/\S+|\s+/g) ?? [value];
}

function wordDiff(left: string, right: string) {
  const changes = diffSequence(tokenize(left), tokenize(right));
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

export function diffText(leftText: string, rightText: string): TextDiff {
  const left = splitLines(leftText);
  const right = splitLines(rightText);
  const changes = diffSequence(left, right);
  const lines: DiffLine[] = [];
  let leftNumber = 0;
  let rightNumber = 0;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  let index = 0;
  while (index < changes.length) {
    const change = changes[index]!;
    if (change.kind === "equal") {
      leftNumber += 1;
      rightNumber += 1;
      unchanged += 1;
      lines.push({
        kind: "equal",
        left: change.value,
        right: change.value,
        leftNumber,
        rightNumber,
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

    const paired = Math.min(pendingDeletes.length, pendingInserts.length);
    for (let pair = 0; pair < paired; pair += 1) {
      const previous = pendingDeletes[pair]!.value;
      const next = pendingInserts[pair]!.value;
      leftNumber += 1;
      rightNumber += 1;
      removed += 1;
      added += 1;
      const words = wordDiff(previous, next);
      lines.push({
        kind: "replace",
        left: previous,
        right: next,
        leftNumber,
        rightNumber,
        leftTokens: words.leftTokens,
        rightTokens: words.rightTokens,
      });
    }
    for (let extra = paired; extra < pendingDeletes.length; extra += 1) {
      leftNumber += 1;
      removed += 1;
      lines.push({
        kind: "delete",
        left: pendingDeletes[extra]!.value,
        right: null,
        leftNumber,
        rightNumber: null,
      });
    }
    for (let extra = paired; extra < pendingInserts.length; extra += 1) {
      rightNumber += 1;
      added += 1;
      lines.push({
        kind: "insert",
        left: null,
        right: pendingInserts[extra]!.value,
        leftNumber: null,
        rightNumber,
      });
    }
  }

  return { lines, added, removed, unchanged };
}
