import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import {
  extractBoardJob,
  isJobBoardHost,
  parseBoardJobInput,
  type BoardJob,
} from "@/lib/job-board";
import { isPublicAddress } from "@/lib/linkedin-job-fetch";

const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 8_000;
const MAX_REDIRECTS = 5;
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const BLOCKED = "That job page blocked this import. Open the job, copy the opening, and paste it here.";
const MISSING = "That opening was not found, or the page hid it. Paste the opening instead.";
const FAILED = "That job link could not be opened. Paste the opening instead.";

export type BoardFetchDeps = {
  fetch?: typeof fetch;
  lookup?: (hostname: string) => Promise<Array<{ address: string }>>;
};

export async function fetchBoardJob(rawUrl: string, deps: BoardFetchDeps = {}): Promise<BoardJob> {
  const ref = parseBoardJobInput(rawUrl);
  const page = await fetchAllowedPage(ref.fetchUrl, deps);
  if (page.blocked) throw new Error(BLOCKED);
  if (!page.html || page.status === 404) throw new Error(MISSING);

  const job = extractBoardJob(page.html, ref);
  if (!job) throw new Error(MISSING);
  return job;
}

async function fetchAllowedPage(startUrl: string, deps: BoardFetchDeps) {
  let current = startUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const url = await assertSafeUrl(current, deps);
    const response = await request(url, deps);
    const status = response.status;

    if (status >= 300 && status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error(FAILED);
      current = new URL(location, url).toString();
      continue;
    }

    const html = await readHtml(response);
    return {
      html,
      blocked: status === 401 || status === 403 || status === 429,
      finalUrl: url.toString(),
      status,
    };
  }

  throw new Error(FAILED);
}

async function assertSafeUrl(value: string, deps: BoardFetchDeps) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(FAILED);
  }

  if (url.protocol !== "https:") throw new Error(FAILED);
  if (url.username || url.password) throw new Error(FAILED);
  if (url.port && url.port !== "443") throw new Error(FAILED);

  const host = url.hostname.toLowerCase();
  if (!isJobBoardHost(host) || isIP(host)) throw new Error(FAILED);

  const records = await (deps.lookup ?? defaultLookup)(host);
  if (!records.length || records.some((record) => !isPublicAddress(record.address))) {
    throw new Error(FAILED);
  }

  return url;
}

async function request(url: URL, deps: BoardFetchDeps) {
  try {
    return await (deps.fetch ?? fetch)(url, {
      method: "GET",
      redirect: "manual",
      cache: "no-store",
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "sk,cs,en;q=0.8",
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error(FAILED);
  }
}

async function readHtml(response: Response) {
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength > MAX_BYTES) throw new Error(FAILED);
  return buffer.toString("utf8");
}

async function defaultLookup(hostname: string) {
  const records = await lookup(hostname, { all: true });
  return records.map((record) => ({ address: record.address }));
}
