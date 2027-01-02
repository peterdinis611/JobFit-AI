import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MatchBusyError, resetMatchGate, withMatchSlot } from "@/lib/match/gate";

describe("match gate", () => {
  it("runs work while a slot is free", async () => {
    resetMatchGate();
    const value = await withMatchSlot(async () => "ok");
    assert.equal(value, "ok");
  });

  it("rejects a waiter after the queue wait", async () => {
    resetMatchGate();
    process.env.MATCH_CONCURRENCY = "1";
    process.env.MATCH_SLOT_WAIT_MS = "80";
    let release = () => {};
    const held = withMatchSlot(
      () =>
        new Promise<string>((resolve) => {
          release = () => resolve("held");
        }),
    );

    await new Promise((resolve) => setTimeout(resolve, 20));
    await assert.rejects(() => withMatchSlot(async () => "late"), MatchBusyError);
    release();
    assert.equal(await held, "held");
    delete process.env.MATCH_CONCURRENCY;
    delete process.env.MATCH_SLOT_WAIT_MS;
    resetMatchGate();
  });
});
