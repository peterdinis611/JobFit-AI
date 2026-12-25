import { describe, expect, it } from "vitest";
import { isTransientDbError, withDbRetry } from "@/lib/db-retry";

describe("withDbRetry timeout protection", () => {
  it("aborts a hanging query after timeoutMs and retries", async () => {
    let attempts = 0;

    const result = await withDbRetry(
      async () => {
        attempts += 1;
        if (attempts === 1) {
          // Simulate a hung DB query that never resolves
          return new Promise<string>(() => undefined);
        }
        return "recovered";
      },
      2,
      40,
    );

    expect(result).toBe("recovered");
    expect(attempts).toBe(2);
  });

  it("throws a 57014 timeout error when all attempts hang", async () => {
    let caught: unknown;
    try {
      await withDbRetry(() => new Promise<string>(() => undefined), 2, 30);
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(Error);
    expect(isTransientDbError(caught)).toBe(true);
  });
});

