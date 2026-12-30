import { parseJsonSafe } from "@/lib/safe-json";
import { decodeEntities, htmlToText } from "@/lib/linkedin-job";

const MIN_JOB_TEXT = 80;
const MAX_JOB_TEXT = 20000;
const MAX_TITLE = 120;
const MAX_HTML = 1_500_000;

export const INVALID_JOB_LINK =
  "Paste a job link from LinkedIn, Profesia.sk, Jobs.cz, or StartupJobs.cz.";

export type JobBoard = "profesia" | "jobs" | "startupjobs";

export type BoardJobRef = {
  board: JobBoard;
  jobId: string;
  sourceUrl: string;
  fetchUrl: string;
};

export type BoardJob = {
  jobId: string;
  jobTitle: string;
  company: string;
  jobText: string;
  sourceUrl: string;
};

export function isJobBoardHost(hostname: string) {
  const host = normalizeHost(hostname);
  return (
    host === "profesia.sk" ||
    host.endsWith(".profesia.sk") ||
    host === "jobs.cz" ||
    host.endsWith(".jobs.cz") ||
    host === "startupjobs.cz" ||
    host.endsWith(".startupjobs.cz")
  );
}

export function parseBoardJobInput(raw: string): BoardJobRef {
  const url = parseHttpsUrl(raw);
  if (!isJobBoardHost(url.hostname)) throw new Error(INVALID_JOB_LINK);

  const host = normalizeHost(url.hostname);
  if (host === "profesia.sk" || host.endsWith(".profesia.sk")) {
    return parseProfesia(url);
  }
  if (host === "jobs.cz" || host.endsWith(".jobs.cz")) {
    return parseJobsCz(url);
  }
  return parseStartupJobs(url);
}

export function storedBoardJobUrl(raw: string | null | undefined) {
  const value = raw?.trim() ?? "";
  if (!value) return "";
  try {
    return parseBoardJobInput(value).sourceUrl;
  } catch {
    return "";
  }
}

export function extractBoardJob(html: string, ref: BoardJobRef): BoardJob | null {
  const page = html.length > MAX_HTML ? html.slice(0, MAX_HTML) : html;
  if (!page.trim() || looksUnavailable(page)) return null;

  const fromJson = extractFromJsonLd(page);
  const fromMarkup = extractFromMarkup(page, ref.board);
  const fromMeta = extractFromMeta(page, ref.board);

  const jobTitle = clip(fromJson.jobTitle || fromMarkup.jobTitle || fromMeta.jobTitle, MAX_TITLE);
  const company = clip(fromJson.company || fromMarkup.company || fromMeta.company, MAX_TITLE);
  const jobText = clip(longestText(fromJson.jobText, fromMarkup.jobText, fromMeta.jobText), MAX_JOB_TEXT);

  if (jobText.length < MIN_JOB_TEXT) return null;

  return {
    jobId: ref.jobId,
    jobTitle,
    company,
    jobText,
    sourceUrl: ref.sourceUrl,
  };
}

function parseProfesia(url: URL): BoardJobRef {
  const match = url.pathname.match(/^\/(?:[a-z]{2}\/)?praca\/[^/]{1,160}\/O(\d{4,12})\/?$/i);
  if (!match?.[1]) throw new Error(INVALID_JOB_LINK);
  const sourceUrl = `https://www.profesia.sk${url.pathname.replace(/\/$/, "")}`;
  return {
    board: "profesia",
    jobId: match[1],
    sourceUrl,
    fetchUrl: sourceUrl,
  };
}

function parseJobsCz(url: URL): BoardJobRef {
  const jobId = jobsCzId(url);
  if (!jobId) throw new Error(INVALID_JOB_LINK);

  const numeric = /^\d{5,12}$/.test(jobId);
  const sourceUrl = numeric
    ? `https://www.jobs.cz/rpd/${jobId}/`
    : `https://${normalizeHost(url.hostname)}${url.pathname}?id=${encodeURIComponent(jobId)}`;

  return {
    board: "jobs",
    jobId,
    sourceUrl,
    fetchUrl: numeric ? sourceUrl : url.toString(),
  };
}

function parseStartupJobs(url: URL): BoardJobRef {
  const match =
    url.pathname.match(/^\/(?:en\/)?nabidka\/(\d{3,10})(?:\/[a-z0-9-]{1,180})?\/?$/i) ||
    url.pathname.match(/^\/en\/job\/(\d{3,10})(?:\/[a-z0-9-]{1,180})?\/?$/i);
  if (!match?.[1]) throw new Error(INVALID_JOB_LINK);

  const path = url.pathname.replace(/\/$/, "");
  const sourceUrl = `https://www.startupjobs.cz${path}`;
  return {
    board: "startupjobs",
    jobId: match[1],
    sourceUrl,
    fetchUrl: sourceUrl,
  };
}

function jobsCzId(url: URL) {
  const path = url.pathname;
  const direct =
    path.match(/^\/rpd\/(\d{5,12})\/?$/i) ||
    path.match(/^\/pd\/(\d{5,12})\/?$/i) ||
    path.match(/^\/fp\/[^/]{1,180}\/(\d{5,12})\/?$/i);
  if (direct?.[1]) return direct[1];

  if (!/^\/detail-pozice\/?$/i.test(path)) return null;
  const id = url.searchParams.get("id")?.trim() ?? "";
  if (/^\d{5,12}$/.test(id)) return id;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return id;
  return null;
}

function parseHttpsUrl(raw: string) {
  const value = raw.trim();
  if (!value) throw new Error(INVALID_JOB_LINK);

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(INVALID_JOB_LINK);
  }

  if (url.protocol !== "https:") throw new Error(INVALID_JOB_LINK);
  if (url.username || url.password) throw new Error(INVALID_JOB_LINK);
  if (url.port && url.port !== "443") throw new Error(INVALID_JOB_LINK);
  return url;
}

function looksUnavailable(html: string) {
  const sample = html.slice(0, 6000).toLowerCase();
  return (
    sample.includes("nabídce vypršela platnost") ||
    sample.includes("ponuka už nie je aktuálna") ||
    sample.includes("nabídka není aktuální")
  );
}

function extractFromJsonLd(html: string) {
  const empty = { jobTitle: "", company: "", jobText: "" };
  const scripts = html.matchAll(
    /<script[^>]{0,300}type=["']application\/ld\+json["'][^>]{0,300}>([\s\S]{0,200000}?)<\/script>/gi,
  );

  for (const match of scripts) {
    const posting = findJobPosting(safeJson(match[1] ?? ""));
    if (!posting) continue;

    const jobTitle = stringField(posting.title) || stringField(posting.name);
    const company = organizationName(posting.hiringOrganization);
    const jobText = htmlToText(descriptionText(posting.description));
    if (jobTitle || company || jobText) {
      return { jobTitle, company, jobText };
    }
  }

  return empty;
}

function extractFromMarkup(html: string, board: JobBoard) {
  if (board === "profesia") {
    const sections = [
      ...innerHtmlAllByClass(html, "se-offer-desc"),
      ...innerHtmlAllByClass(html, "details-desc"),
    ];
    return {
      jobTitle: htmlToText(firstMatch(html, /<h1[^>]{0,200}>([\s\S]{0,400}?)<\/h1>/i)),
      company: htmlToText(
        firstMatch(html, /Spoločnosť:\s*<\/strong>\s*<a[^>]{0,300}>([\s\S]{0,200}?)<\/a>/i) ||
          firstMatch(html, /Company:\s*<\/strong>\s*<a[^>]{0,300}>([\s\S]{0,200}?)<\/a>/i),
      ),
      jobText: htmlToText(sections.join("\n")),
    };
  }

  if (board === "jobs") {
    return {
      jobTitle: htmlToText(
        firstMatch(html, /class=["'][^"']{0,200}cp-detail__header-title[^"']{0,200}["'][^>]{0,200}>([\s\S]{0,400}?)<\/(?:h1|h2)>/i) ||
          firstMatch(html, /<h1[^>]{0,200}>([\s\S]{0,400}?)<\/h1>/i),
      ),
      company: htmlToText(
        firstMatch(
          html,
          /class=["'][^"']{0,200}cp-info__item--company[^"']{0,200}["'][^>]{0,80}>([\s\S]{0,500}?)<\/(?:div|li|p)>/i,
        ),
      ).replace(/^společnost\s+/i, ""),
      jobText: htmlToText(innerHtmlByClass(html, "cp-detail__content")),
    };
  }

  return {
    jobTitle: htmlToText(firstMatch(html, /<h1[^>]{0,200}>([\s\S]{0,400}?)<\/h1>/i)),
    company: htmlToText(firstMatch(html, /href=["']\/startup\/[^"']{1,160}["'][^>]{0,200}>([\s\S]{0,200}?)<\/a>/i)),
    jobText: htmlToText(
      innerHtmlByClass(html, "job-description") || innerHtmlByClass(html, "offer-description"),
    ),
  };
}

function extractFromMeta(html: string, board: JobBoard) {
  const title = clip(metaContent(html, "og:title") || tagText(html, "title"), 300);
  const description = htmlToText(metaContent(html, "og:description") || metaContent(html, "description"));
  const cleanedTitle = title
    .replace(/\s+\|\s+PROFESIA\.SK$/i, "")
    .replace(/\s+\|\s+StartupJobs\.cz$/i, "")
    .replace(/\s+-\s+Detail pozice\s+\|\s+.+$/i, "")
    .trim();

  return {
    jobTitle: cleanedTitle,
    company: board === "profesia" ? cleanedTitle.split("|").at(-1)?.trim() ?? "" : "",
    jobText: description === "..." ? "" : description,
  };
}

function findJobPosting(value: unknown): Record<string, unknown> | null {
  if (!value) return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findJobPosting(item);
      if (found) return found;
    }
    return null;
  }
  if (typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const type = record["@type"];
  const types = Array.isArray(type) ? type : [type];
  if (types.some((item) => String(item).toLowerCase() === "jobposting")) {
    return record;
  }
  if (record["@graph"]) return findJobPosting(record["@graph"]);
  return null;
}

function descriptionText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(descriptionText).filter(Boolean).join("\n\n");
  if (value && typeof value === "object" && "value" in value) {
    return descriptionText((value as { value: unknown }).value);
  }
  return "";
}

function organizationName(value: unknown) {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "name" in value) {
    return stringField((value as { name: unknown }).name);
  }
  return "";
}

function stringField(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function safeJson(raw: string) {
  try {
    return parseJsonSafe(raw.trim());
  } catch {
    return null;
  }
}

function metaContent(html: string, key: string) {
  const property = html.match(
    new RegExp(
      `<meta[^>]{1,400}(?:property|name)=["']${escapeRegExp(key)}["'][^>]{0,400}content=["']([^"']{0,2000})["'][^>]{0,400}>`,
      "i",
    ),
  );
  if (property?.[1]) return decodeEntities(property[1]);
  const reversed = html.match(
    new RegExp(
      `<meta[^>]{1,400}content=["']([^"']{0,2000})["'][^>]{0,400}(?:property|name)=["']${escapeRegExp(key)}["'][^>]{0,400}>`,
      "i",
    ),
  );
  return reversed?.[1] ? decodeEntities(reversed[1]) : "";
}

function tagText(html: string, tag: string) {
  return htmlToText(firstMatch(html, new RegExp(`<${tag}[^>]{0,200}>([\\s\\S]{0,2000}?)</${tag}>`, "i")));
}

function firstMatch(html: string, pattern: RegExp) {
  return html.match(pattern)?.[1] ?? "";
}

function innerHtmlAllByClass(html: string, className: string) {
  const found: string[] = [];
  let offset = 0;
  while (offset < html.length && found.length < 12) {
    const next = innerHtmlByClass(html.slice(offset), className);
    if (!next) break;
    found.push(next);
    const marker = html.indexOf(className, offset);
    if (marker < 0) break;
    offset = marker + className.length + next.length;
  }
  return found;
}

function innerHtmlByClass(html: string, className: string) {
  const open = html.match(
    new RegExp(
      `<([a-z0-9]{1,20})([^>]{0,400}class=["'][^"']{0,200}${escapeRegExp(className)}[^"']{0,200}["'][^>]{0,400})>`,
      "i",
    ),
  );
  if (!open || open.index === undefined) return "";

  const tag = open[1].toLowerCase();
  const start = open.index + open[0].length;
  const token = new RegExp(`</?${tag}\\b[^>]{0,400}>`, "gi");
  token.lastIndex = start;
  let depth = 1;
  let match: RegExpExecArray | null;
  while ((match = token.exec(html))) {
    if (match[0].startsWith("</")) depth -= 1;
    else if (!match[0].endsWith("/>")) depth += 1;
    if (depth === 0) return html.slice(start, match.index);
  }
  return html.slice(start);
}

function longestText(...values: string[]) {
  return values.reduce((best, current) => (current.trim().length > best.trim().length ? current : best), "");
}

function clip(value: string, max: number) {
  const trimmed = value.trim();
  return trimmed.length > max ? trimmed.slice(0, max).trim() : trimmed;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeHost(hostname: string) {
  return hostname.trim().toLowerCase().replace(/\.$/, "");
}
