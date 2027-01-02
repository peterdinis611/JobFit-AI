"use strict";

const { createHash } = require("node:crypto");
const { mkdir, readdir, readFile, rename, stat, unlink, writeFile } = require("node:fs/promises");
const path = require("node:path");

const MAX_ENTRIES = 400;
const cacheRoot = process.env.JOBFIT_CACHE_DIR || path.join(process.cwd(), ".data", "next-cache");
const entriesDir = path.join(cacheRoot, "entries");
const tagsPath = path.join(cacheRoot, "tags.json");

const pendingSets = new Map();
let tagTimestamps = {};
let tagsLoaded = false;

function streamFromBytes(bytes) {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
}

function entryPath(cacheKey) {
  return path.join(entriesDir, `${createHash("sha256").update(cacheKey).digest("hex")}.json`);
}

async function ensureStore() {
  await mkdir(entriesDir, { recursive: true, mode: 0o700 });
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return null;
  }
}

async function writeJson(file, value) {
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, JSON.stringify(value), { mode: 0o600 });
  await rename(temp, file);
}

async function loadTags() {
  const stored = await readJson(tagsPath);
  tagTimestamps = stored && typeof stored === "object" ? stored : {};
  tagsLoaded = true;
}

async function persistTags() {
  await ensureStore();
  await writeJson(tagsPath, tagTimestamps);
}

function tagState(tag) {
  return tagTimestamps[tag] || {};
}

async function evictIfNeeded() {
  const names = await readdir(entriesDir).catch(() => []);
  if (names.length <= MAX_ENTRIES) return;
  const files = await Promise.all(
    names
      .filter((name) => name.endsWith(".json"))
      .map(async (name) => {
        const file = path.join(entriesDir, name);
        const info = await stat(file).catch(() => null);
        return info ? { file, mtime: info.mtimeMs } : null;
      }),
  );
  const ranked = files.filter(Boolean).sort((left, right) => left.mtime - right.mtime);
  const extra = ranked.length - MAX_ENTRIES;
  for (const item of ranked.slice(0, Math.max(0, extra))) {
    await unlink(item.file).catch(() => {});
  }
}

const handler = {
  async get(cacheKey) {
    const pending = pendingSets.get(cacheKey);
    if (pending) await pending;

    try {
      if (!tagsLoaded) await loadTags();
      const stored = await readJson(entryPath(cacheKey));
      if (!stored?.value) return undefined;

      let revalidate = stored.revalidate;
      for (const tag of stored.tags || []) {
        const { stale = 0, expired = 0 } = tagState(tag);
        if (expired > stored.timestamp && expired <= Date.now()) {
          return undefined;
        }
        if (stale > stored.timestamp) {
          revalidate = -1;
        }
      }

      return {
        tags: stored.tags || [],
        stale: stored.stale,
        timestamp: stored.timestamp,
        expire: stored.expire,
        revalidate,
        value: streamFromBytes(Uint8Array.from(Buffer.from(stored.value, "base64"))),
      };
    } catch {
      return undefined;
    }
  },

  async set(cacheKey, pendingEntry) {
    let resolvePending = () => {};
    const pending = new Promise((resolve) => {
      resolvePending = resolve;
    });
    pendingSets.set(cacheKey, pending);

    try {
      const entry = await pendingEntry;
      if (!process.env.__NEXT_DEV_SERVER && entry.expire === 0) return;

      const value = new Uint8Array(await new Response(entry.value).arrayBuffer());
      await ensureStore();
      await writeJson(entryPath(cacheKey), {
        tags: entry.tags,
        stale: entry.stale,
        timestamp: entry.timestamp,
        expire: entry.expire,
        revalidate: entry.revalidate,
        value: Buffer.from(value).toString("base64"),
      });
      await evictIfNeeded();
    } catch {
      /* A missed write only means the next read recomputes the value. */
    } finally {
      resolvePending();
      pendingSets.delete(cacheKey);
    }
  },

  async refreshTags() {
    try {
      await loadTags();
    } catch {
      tagTimestamps = {};
      tagsLoaded = true;
    }
  },

  async getExpiration(tags) {
    if (!tagsLoaded) await loadTags();
    return Math.max(...tags.map((tag) => tagState(tag).expired || 0), 0);
  },

  async updateTags(tags, durations) {
    if (!tagsLoaded) await loadTags();
    const now = Date.now();
    for (const tag of tags) {
      const current = { ...tagState(tag) };
      if (durations) {
        current.stale = now;
        if (durations.expire !== undefined) {
          current.expired = now + durations.expire * 1000;
        }
      } else {
        current.expired = now;
      }
      tagTimestamps[tag] = current;
    }
    try {
      await persistTags();
    } catch {
      /* Keep the in-memory tag state even if the disk write fails. */
    }
  },
};

module.exports = handler;
