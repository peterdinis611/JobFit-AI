import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { inspectResume } from "@/lib/resume/inspect";

describe("inspectResume", () => {
  it("still finds a normal email address", () => {
    const insight = inspectResume(
      "Senior engineer. Email peter@example.com. University degree. Shipped 20% faster with React.",
    );
    assert.equal(insight.checks.find((check) => check.id === "contact")?.ok, true);
  });

  it("finishes quickly on a long crafted resume without an email", () => {
    const started = performance.now();
    inspectResume("A".repeat(40000));
    assert.equal(performance.now() - started < 100, true);
  });

  it("still finds a normal phone number", () => {
    const insight = inspectResume("Call +421 905 123 456. University degree.");
    assert.equal(insight.checks.find((check) => check.id === "contact")?.ok, true);
  });
});
