import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applicationStatusLabel,
  applicationStatuses,
  normalizeApplicationStatus,
} from "@/lib/application-status";

describe("application status", () => {
  it("keeps the four pipeline columns", () => {
    assert.deepEqual([...applicationStatuses], ["saved", "applied", "interview", "rejected"]);
  });

  it("falls unknown values back to saved", () => {
    assert.equal(normalizeApplicationStatus("applied"), "applied");
    assert.equal(normalizeApplicationStatus("hired"), "saved");
    assert.equal(normalizeApplicationStatus(""), "saved");
    assert.equal(normalizeApplicationStatus(null), "saved");
  });

  it("labels each status for the board", () => {
    assert.equal(applicationStatusLabel("saved"), "Saved");
    assert.equal(applicationStatusLabel("applied"), "Applied");
    assert.equal(applicationStatusLabel("interview"), "Interview");
    assert.equal(applicationStatusLabel("rejected"), "Rejected");
  });
});
