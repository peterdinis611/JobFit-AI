export type DiffKind = "equal" | "insert" | "delete";

export type SequenceChange<T> = {
  kind: DiffKind;
  value: T;
};

const COARSE_LIMIT = 4000;

export function diffSequence<T>(
  left: readonly T[],
  right: readonly T[],
  same: (a: T, b: T) => boolean = Object.is,
): SequenceChange<T>[] {
  const n = left.length;
  const m = right.length;
  if (n === 0) return right.map((value) => ({ kind: "insert", value }));
  if (m === 0) return left.map((value) => ({ kind: "delete", value }));

  let prefix = 0;
  while (prefix < n && prefix < m && same(left[prefix]!, right[prefix]!)) {
    prefix += 1;
  }

  let leftEnd = n;
  let rightEnd = m;
  while (
    leftEnd > prefix &&
    rightEnd > prefix &&
    same(left[leftEnd - 1]!, right[rightEnd - 1]!)
  ) {
    leftEnd -= 1;
    rightEnd -= 1;
  }

  const prefixChanges = left.slice(0, prefix).map((value) => ({
    kind: "equal" as const,
    value,
  }));
  const suffixChanges = left.slice(leftEnd).map((value) => ({
    kind: "equal" as const,
    value,
  }));
  const midLeft = left.slice(prefix, leftEnd);
  const midRight = right.slice(prefix, rightEnd);

  if (midLeft.length === 0) {
    return [
      ...prefixChanges,
      ...midRight.map((value) => ({ kind: "insert" as const, value })),
      ...suffixChanges,
    ];
  }
  if (midRight.length === 0) {
    return [
      ...prefixChanges,
      ...midLeft.map((value) => ({ kind: "delete" as const, value })),
      ...suffixChanges,
    ];
  }

  const mid =
    midLeft.length + midRight.length > COARSE_LIMIT
      ? [
          ...midLeft.map((value) => ({ kind: "delete" as const, value })),
          ...midRight.map((value) => ({ kind: "insert" as const, value })),
        ]
      : myers(midLeft, midRight, same);

  return [...prefixChanges, ...mid, ...suffixChanges];
}

function myers<T>(
  left: readonly T[],
  right: readonly T[],
  same: (a: T, b: T) => boolean,
): SequenceChange<T>[] {
  const n = left.length;
  const m = right.length;
  const max = n + m;
  const offset = max;
  let current = new Int32Array(2 * max + 1);
  const trace: Int32Array[] = [];

  for (let distance = 0; distance <= max; distance += 1) {
    const next = new Int32Array(current);
    for (let diagonal = -distance; diagonal <= distance; diagonal += 2) {
      let x: number;
      if (
        diagonal === -distance ||
        (diagonal !== distance &&
          current[offset + diagonal - 1]! < current[offset + diagonal + 1]!)
      ) {
        x = current[offset + diagonal + 1]!;
      } else {
        x = current[offset + diagonal - 1]! + 1;
      }
      let y = x - diagonal;
      while (x < n && y < m && same(left[x]!, right[y]!)) {
        x += 1;
        y += 1;
      }
      next[offset + diagonal] = x;
      if (x >= n && y >= m) {
        trace.push(next);
        return backtrack(left, right, same, trace, offset);
      }
    }
    trace.push(next);
    current = next;
  }

  return [
    ...left.map((value) => ({ kind: "delete" as const, value })),
    ...right.map((value) => ({ kind: "insert" as const, value })),
  ];
}

function backtrack<T>(
  left: readonly T[],
  right: readonly T[],
  same: (a: T, b: T) => boolean,
  trace: Int32Array[],
  offset: number,
): SequenceChange<T>[] {
  let x = left.length;
  let y = right.length;
  const changes: SequenceChange<T>[] = [];

  for (let distance = trace.length - 1; distance >= 0; distance -= 1) {
    const snapshot = trace[distance]!;
    const diagonal = x - y;
    const previousDiagonal =
      diagonal === -distance ||
      (diagonal !== distance &&
        snapshot[offset + diagonal - 1]! < snapshot[offset + diagonal + 1]!)
        ? diagonal + 1
        : diagonal - 1;
    const previousX = distance === 0 ? 0 : snapshot[offset + previousDiagonal]!;
    const previousY = previousX - previousDiagonal;

    while (x > previousX && y > previousY) {
      changes.push({ kind: "equal", value: left[x - 1]! });
      x -= 1;
      y -= 1;
    }

    if (distance === 0) break;

    if (x === previousX) {
      changes.push({ kind: "insert", value: right[y - 1]! });
      y -= 1;
    } else {
      changes.push({ kind: "delete", value: left[x - 1]! });
      x -= 1;
    }
  }

  return changes.reverse();
}
