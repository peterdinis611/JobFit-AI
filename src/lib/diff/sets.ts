function keyOf(value: string) {
  return value.trim().toLowerCase();
}

export function diffLists(left: readonly string[], right: readonly string[]) {
  const leftSeen = new Map<string, string>();
  const rightSeen = new Map<string, string>();

  for (const item of left) {
    const key = keyOf(item);
    if (key && !leftSeen.has(key)) leftSeen.set(key, item);
  }
  for (const item of right) {
    const key = keyOf(item);
    if (key && !rightSeen.has(key)) rightSeen.set(key, item);
  }

  const shared: string[] = [];
  const onlyLeft: string[] = [];
  const onlyRight: string[] = [];

  for (const [key, item] of leftSeen) {
    if (rightSeen.has(key)) shared.push(item);
    else onlyLeft.push(item);
  }
  for (const [key, item] of rightSeen) {
    if (!leftSeen.has(key)) onlyRight.push(item);
  }

  return { shared, onlyLeft, onlyRight };
}

export function keywordShift(
  leftPresent: readonly string[],
  leftMissing: readonly string[],
  rightPresent: readonly string[],
  rightMissing: readonly string[],
) {
  const gained = diffLists(leftMissing, rightPresent).shared;
  const dropped = diffLists(leftPresent, rightMissing).shared;
  const stillMissing = diffLists(leftMissing, rightMissing).shared;
  const stillPresent = diffLists(leftPresent, rightPresent).shared;
  return { gained, dropped, stillMissing, stillPresent };
}
