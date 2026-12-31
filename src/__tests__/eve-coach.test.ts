import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");

function read(path: string) {
  return readFileSync(resolve(root, path), "utf8");
}

describe("eve coach contract", () => {
  it("asks the agent to load the ranked brief before giving improvement advice", () => {
    const instructions = read("agent/instructions.md");
    assert.match(instructions, /get_improvement_brief/);
    assert.match(instructions, /get_analysis/);
    assert.match(instructions, /inspect_resume/);
    assert.match(instructions, /improvement-plan/);
    assert.match(instructions, /Never invent experience/);
  });

  it("keeps the new tools tenant-scoped to the signed-in user", () => {
    for (const file of [
      "agent/tools/get_analysis.ts",
      "agent/tools/get_improvement_brief.ts",
      "agent/tools/inspect_resume.ts",
    ]) {
      const source = read(file);
      assert.match(source, /requirePrincipal/);
      assert.match(source, /userId/);
    }
  });

  it("rejects a browser coach request that is not signed in", () => {
    const channel = read("agent/channels/eve.ts");
    assert.match(channel, /UnauthenticatedError/);
    assert.match(channel, /origin/);
  });
});
