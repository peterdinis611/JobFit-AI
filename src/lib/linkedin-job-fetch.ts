import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import {
  extractLinkedInJob,
  isLinkedInHost,
  isLinkedInShortHost,
  jobIdFromLinkedInUrl,
  looksLikeLinkedInWall,
  parseLinkedInJobInput,
  type LinkedInJob,
} from "@/lib/linkedin-job";

const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 8_000;
const MAX_REDIRECTS = 4;
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const BLOCKED =
  "LinkedIn blocked this import. Open the job, copy the opening, and paste it here.";
const MISSING =
  "That LinkedIn opening was not found, or LinkedIn hid it. Paste the opening instead.";
const FAILED = "That LinkedIn link could not be opened. Paste the opening instead.";

export type LinkedInFetchDeps = {
  fetch?: typeof fetch;
  lookup?: (hostname: string) => Promise<Array<{ address: string }>>;
};

export async function fetchLinkedInJob(
  rawUrl: string,
  deps: LinkedInFetchDeps = {},
): Promise<LinkedInJob> {
  const parsed = parseLinkedInJobInput(rawUrl);
  const jobId = parsed.shortLink
    ? await resolveShortLink(parsed.sourceUrl, deps)
    : parsed.jobId;

  const urls = [
    `https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${jobId}`,
    `https://www.linkedin.com/jobs/view/${jobId}`,
  ];

  let sawWall = false;
  for (const url of urls) {
    const page = await fetchAllowedPage(url, deps);
    if (page.blocked) {
      sawWall = true;
      continue;
    }
    if (!page.html) continue;
    const job = extractLinkedInJob(page.html, jobId);
    if (job) return job;
  }

  if (sawWall) throw new Error(BLOCKED);
  throw new Error(MISSING);
}

async function resolveShortLink(url: string, deps: LinkedInFetchDeps) {
  const page = await fetchAllowedPage(url, deps, { allowShortHost: true });
  const finalUrl = page.finalUrl;
  if (!finalUrl) throw new Error(FAILED);

  let parsed: URL;
  try {
    parsed = new URL(finalUrl);
  } catch {
    throw new Error(FAILED);
  }
  if (!isLinkedInHost(parsed.hostname)) throw new Error(FAILED);
  const jobId = jobIdFromLinkedInUrl(parsed);
  if (!jobId) throw new Error(FAILED);
  return jobId;
}

async function fetchAllowedPage(
  startUrl: string,
  deps: LinkedInFetchDeps,
  options: { allowShortHost?: boolean } = {},
) {
  let current = startUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const url = await assertSafeUrl(current, deps, options.allowShortHost === true);
    const response = await request(url, deps);
    const status = response.status;

    if (status >= 300 && status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error(FAILED);
      current = new URL(location, url).toString();
      continue;
    }

    const html = await readHtml(response);
    const blocked =
      status === 401 ||
      status === 403 ||
      status === 429 ||
      status === 999 ||
      looksLikeLinkedInWall(html);

    return {
      html,
      blocked,
      finalUrl: url.toString(),
      status,
    };
  }

  throw new Error(FAILED);
}

async function assertSafeUrl(
  value: string,
  deps: LinkedInFetchDeps,
  allowShortHost: boolean,
) {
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
  const allowed = isLinkedInHost(host) || (allowShortHost && isLinkedInShortHost(host));
  if (!allowed) throw new Error(FAILED);
  if (isIP(host)) throw new Error(FAILED);

  const records = await (deps.lookup ?? defaultLookup)(host);
  if (!records.length || records.some((record) => !isPublicAddress(record.address))) {
    throw new Error(FAILED);
  }

  return url;
}

async function request(url: URL, deps: LinkedInFetchDeps) {
  try {
    return await (deps.fetch ?? fetch)(url, {
      method: "GET",
      redirect: "manual",
      cache: "no-store",
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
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

export function isPublicAddress(address: string) {
  const value = address.trim().toLowerCase();
  if (!value) return false;

  if (value.startsWith("::ffff:")) {
    return isPublicAddress(value.slice(7));
  }

  if (isIP(value) === 4) {
    const parts = value.split(".").map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    if (a >= 224) return false;
    return true;
  }

  if (isIP(value) === 6) {
    if (value === "::1" || value === "::") return false;
    if (value.startsWith("fc") || value.startsWith("fd")) return false;
    if (value.startsWith("fe80:")) return false;
    return true;
  }

  return false;
}
