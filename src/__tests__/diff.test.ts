import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { diffSequence } from "@/lib/diff/sequence";
import { diffLists, keywordShift } from "@/lib/diff/sets";
import { diffHunks, diffText, lineSimilarity } from "@/lib/diff/text-diff";

describe("diffSequence", () => {
  it("keeps a shared prefix and suffix around a middle edit", () => {
    const changes = diffSequence(
      ["keep", "old", "tail"],
      ["keep", "new", "tail"],
    );
    assert.deepEqual(
      changes.map((item) => item.kind),
      ["equal", "delete", "insert", "equal"],
    );
  });

  it("treats empty sides as insert or delete runs", () => {
    assert.deepEqual(
      diffSequence([], ["a"]).map((item) => item.kind),
      ["insert"],
    );
    assert.deepEqual(
      diffSequence(["a"], []).map((item) => item.kind),
      ["delete"],
    );
  });
});

describe("diffText", () => {
  it("pairs rewritten lines by shared words instead of pairing by order alone", () => {
    const diff = diffText(
      "Built React dashboards\nWrote SQL reports\nUnrelated leftover",
      "Managed a payroll calendar\nBuilt React dashboards with TypeScript\nWrote SQL reports for finance",
    );
    const rewritten = diff.lines.filter((line) => line.kind === "replace");
    assert.equal(rewritten.length, 2);
    assert.equal(rewritten[0]?.left, "Built React dashboards");
    assert.equal(rewritten[0]?.right, "Built React dashboards with TypeScript");
    assert.equal(rewritten[1]?.left, "Wrote SQL reports");
    assert.equal(rewritten[1]?.right, "Wrote SQL reports for finance");
  });

  it("marks a relocated line as moved", () => {
    const diff = diffText("alpha\nbravo\ncharlie", "bravo\ncharlie\nalpha");
    assert.equal(diff.moved, 1);
    assert.equal(diff.added, 0);
    assert.equal(diff.removed, 0);
    assert.equal(
      diff.lines.filter((line) => line.moved).length,
      2,
    );
  });

  it("can ignore spacing and case", () => {
    const spaced = diffText("Hello   World", "Hello World", { ignoreWhitespace: true });
    assert.equal(spaced.added, 0);
    assert.equal(spaced.removed, 0);
    assert.equal(spaced.lines[0]?.whitespace, true);

    const cased = diffText("React", "react", { ignoreCase: true });
    assert.equal(cased.added, 0);
    assert.equal(cased.removed, 0);
  });

  it("scores identical texts as fully similar", () => {
    const diff = diffText("same\nlines", "same\nlines");
    assert.equal(diff.similarity, 100);
    assert.equal(diff.unchanged, 2);
  });
});

describe("lineSimilarity", () => {
  it("scores overlapping resume bullets higher than unrelated lines", () => {
    assert.equal(lineSimilarity("Built React dashboards", "Built React dashboards with TypeScript") > 0.6, true);
    assert.equal(lineSimilarity("Built React dashboards", "Managed payroll") < 0.3, true);
  });
});

describe("diffHunks", () => {
  it("collapses long unchanged runs and keeps nearby context", () => {
    const left = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n"].join("\n");
    const right = ["a", "b", "c", "d", "e", "f", "G", "h", "i", "j", "k", "l", "m", "n"].join("\n");
    const blocks = diffHunks(diffText(left, right).lines);
    assert.equal(blocks.some((block) => block.type === "gap"), true);
    assert.equal(blocks.some((block) => block.type === "hunk"), true);
  });
});

describe("keywordShift", () => {
  it("finds terms that moved between present and missing", () => {
    const shift = keywordShift(
      ["React", "SQL"],
      ["TypeScript"],
      ["React", "TypeScript"],
      ["SQL"],
    );
    assert.deepEqual(shift.gained, ["TypeScript"]);
    assert.deepEqual(shift.dropped, ["SQL"]);
  });

  it("still splits shared and unique list items", () => {
    const diff = diffLists(["React", "SQL"], ["sql", "Go"]);
    assert.deepEqual(diff.shared, ["SQL"]);
    assert.deepEqual(diff.onlyLeft, ["React"]);
    assert.deepEqual(diff.onlyRight, ["Go"]);
  });
});
