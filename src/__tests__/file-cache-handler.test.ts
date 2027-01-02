import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, it } from "node:test";

const require = createRequire(import.meta.url);

describe("file cache handler", () => {
  it("stores a remote cache entry and drops it after the tag expires", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "jobfit-cache-"));
    process.env.JOBFIT_CACHE_DIR = dir;
    const handlerPath = path.resolve(import.meta.dirname, "../../cache-handlers/file.cjs");
    delete require.cache[handlerPath];
    const handler = require(handlerPath) as {
      get: (key: string, tags: string[]) => Promise<{ value: ReadableStream<Uint8Array> } | undefined>;
      set: (key: string, entry: Promise<unknown>) => Promise<void>;
      updateTags: (tags: string[]) => Promise<void>;
      refreshTags: () => Promise<void>;
    };

    try {
      const bytes = new TextEncoder().encode("cached-workspace");
      await handler.set(
        "workspace-index",
        Promise.resolve({
          value: new ReadableStream({
            start(controller) {
              controller.enqueue(bytes);
              controller.close();
            },
          }),
          tags: ["profile:demo"],
          stale: 300,
          timestamp: Date.now() - 1_000,
          expire: 3600,
          revalidate: 300,
        }),
      );

      const hit = await handler.get("workspace-index", []);
      assert.ok(hit);
      assert.equal(await new Response(hit.value).text(), "cached-workspace");

      await handler.updateTags(["profile:demo"]);
      await handler.refreshTags();
      assert.equal(await handler.get("workspace-index", []), undefined);
    } finally {
      await rm(dir, { recursive: true, force: true });
      delete process.env.JOBFIT_CACHE_DIR;
    }
  });
});
