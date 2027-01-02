import { parseJsonSafe } from "@/lib/safe-json";

const JOB_ID = /(\d{6,20})/;
const MIN_JOB_TEXT = 80;
const MAX_JOB_TEXT = 20000;
const MAX_TITLE = 120;
const MAX_HTML = 1_500_000;

export type LinkedInJob = {
  jobId: string;
  jobTitle: string;
  company: string;
  jobText: string;
  sourceUrl: string;
};

export type LinkedInJobRef = {
  jobId: string;
  sourceUrl: string;
  guestUrl: string;
  shortLink: boolean;
};

const INVALID_LINK =
  "Paste a LinkedIn job link, such as https://www.linkedin.com/jobs/view/1234567890.";

export function canonicalLinkedInJobUrl(jobId: string) {
  return `https://www.linkedin.com/jobs/view/${jobId}`;
}

export function storedLinkedInJobUrl(raw: string | null | undefined) {
  const value = raw?.trim() ?? "";
  if (!value) return "";
  try {
    return parseLinkedInJobInput(value).sourceUrl;
  } catch {
    return "";
  }
}

export function linkedInGuestJobUrl(jobId: string) {
  return `https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${jobId}`;
}

export function isLinkedInHost(hostname: string) {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  return host === "linkedin.com" || host.endsWith(".linkedin.com");
}

export function isLinkedInShortHost(hostname: string) {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  return host === "lnkd.in" || host === "www.lnkd.in";
}

export function parseLinkedInJobInput(raw: string): LinkedInJobRef {
  const value = raw.trim();
  if (!value) throw new Error(INVALID_LINK);

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(INVALID_LINK);
  }

  if (url.protocol !== "https:") throw new Error(INVALID_LINK);
  if (url.username || url.password) throw new Error(INVALID_LINK);
  if (url.port && url.port !== "443") throw new Error(INVALID_LINK);

  if (isLinkedInShortHost(url.hostname)) {
    if (!/^\/[A-Za-z0-9_-]{1,64}\/?$/.test(url.pathname)) throw new Error(INVALID_LINK);
    return {
      jobId: "",
      sourceUrl: url.toString(),
      guestUrl: "",
      shortLink: true,
    };
  }

  if (!isLinkedInHost(url.hostname)) throw new Error(INVALID_LINK);

  const jobId = jobIdFromLinkedInUrl(url);
  if (!jobId) throw new Error(INVALID_LINK);

  return {
    jobId,
    sourceUrl: canonicalLinkedInJobUrl(jobId),
    guestUrl: linkedInGuestJobUrl(jobId),
    shortLink: false,
  };
}

export function jobIdFromLinkedInUrl(url: URL) {
  const current = url.searchParams.get("currentJobId");
  if (current && JOB_ID.test(current) && current === current.match(JOB_ID)?.[0]) {
    return current;
  }

  const view = url.pathname.match(/\/jobs\/view\/(?:[^/]{0,200}-)?(\d{6,20})\/?$/i);
  if (view?.[1]) return view[1];

  const guest = url.pathname.match(/\/jobs-guest\/jobs\/api\/jobPosting\/(\d{6,20})\/?$/i);
  if (guest?.[1]) return guest[1];

  return null;
}

export function extractLinkedInJob(html: string, jobId: string): LinkedInJob | null {
  const page = html.length > MAX_HTML ? html.slice(0, MAX_HTML) : html;
  if (!page.trim() || looksLikeLinkedInWall(page)) return null;

  const fromJson = extractFromJsonLd(page);
  const fromMarkup = extractFromMarkup(page);
  const fromMeta = extractFromMeta(page);

  const jobTitle = clip(fromJson.jobTitle || fromMarkup.jobTitle || fromMeta.jobTitle, MAX_TITLE);
  const company = clip(fromJson.company || fromMarkup.company || fromMeta.company, MAX_TITLE);
  const jobText = clip(
    longestText(fromJson.jobText, fromMarkup.jobText, fromMeta.jobText).replace(
      /^description\s+/i,
      "",
    ),
    MAX_JOB_TEXT,
  );

  if (jobText.length < MIN_JOB_TEXT) return null;

  return {
    jobId,
    jobTitle,
    company,
    jobText,
    sourceUrl: canonicalLinkedInJobUrl(jobId),
  };
}

export function looksLikeLinkedInWall(html: string) {
  const sample = html.slice(0, 8000).toLowerCase();
  if (sample.includes("authwall") || sample.includes("checkpoint/challenge")) return true;
  if (sample.includes('http-equiv="refresh"') && sample.includes("linkedin.com")) return true;
  if (html.length < 40_000 && sample.includes("var _0x") && !html.includes("JobPosting")) {
    return true;
  }
  return false;
}

function extractFromJsonLd(html: string) {
  const empty = { jobTitle: "", company: "", jobText: "" };
  const scripts = html.matchAll(
    /<script[^>]{0,300}type=["']application\/ld\+json["'][^>]{0,300}>([\s\S]{0,200000}?)<\/script>/gi,
  );

  for (const match of scripts) {
    const parsed = safeJson(match[1] ?? "");
    const posting = findJobPosting(parsed);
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

function extractFromMarkup(html: string) {
  return {
    jobTitle: htmlToText(
      firstMatch(html, /class=["'][^"']{0,200}top-card-layout__title[^"']{0,200}["'][^>]{0,200}>([\s\S]{0,400}?)<\/(?:h1|h2|h3)>/i) ||
        firstMatch(html, /class=["'][^"']{0,200}job-details-jobs-unified-top-card__job-title[^"']{0,200}["'][^>]{0,200}>([\s\S]{0,400}?)<\/(?:h1|h2)>/i),
    ),
    company: htmlToText(
      firstMatch(html, /class=["'][^"']{0,200}topcard__org-name-link[^"']{0,200}["'][^>]{0,200}>([\s\S]{0,400}?)<\/a>/i) ||
        firstMatch(html, /class=["'][^"']{0,200}topcard__flavor[^"']{0,200}["'][^>]{0,200}>([\s\S]{0,400}?)<\/(?:a|span)>/i),
    ),
    jobText: htmlToText(
      innerHtmlByClass(html, "show-more-less-html__markup") ||
        innerHtmlByClass(html, "jobs-description__content"),
    ),
  };
}

function extractFromMeta(html: string) {
  const title = clip(metaContent(html, "og:title") || tagText(html, "title"), 300);
  const description = htmlToText(metaContent(html, "og:description") || metaContent(html, "description"));
  const hiring = title.match(/^(.{1,120}?)\s+hiring\s+(.{1,120}?)(?:\s+in\s+.{1,80})?\s+\|\s+LinkedIn$/i);

  return {
    jobTitle: hiring?.[2]?.trim() || title.replace(/\s+\|\s+LinkedIn$/i, "").trim(),
    company: hiring?.[1]?.trim() || "",
    jobText: description,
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

function innerHtmlByClass(html: string, className: string) {
  const open = html.match(
    new RegExp(`<([a-z0-9]{1,20})([^>]{0,400}class=["'][^"']{0,200}${escapeRegExp(className)}[^"']{0,200}["'][^>]{0,400})>`, "i"),
  );
  if (!open || open.index === undefined) return "";

  const tag = open[1].toLowerCase();
  const start = open.index + open[0].length;
  const token = new RegExp(`</?${tag}\\b[^>]{0,400}>`, "gi");
  token.lastIndex = start;
  let depth = 1;
  let match: RegExpExecArray | null;
  for (;;) {
    match = token.exec(html);
    if (!match) break;
    if (match[0].startsWith("</")) depth -= 1;
    else if (!match[0].endsWith("/>")) depth += 1;
    if (depth === 0) return html.slice(start, match.index);
  }
  return html.slice(start);
}

export function htmlToText(value: string) {
  return decodeEntities(
    value
      .replace(/<\s{0,20}br\s{0,20}\/?>/gi, "\n")
      .replace(/<\/\s{0,20}(p|div|li|h[1-6]|tr|section)\s{0,20}>/gi, "\n")
      .replace(/<\s{0,20}li[^>]{0,200}>/gi, "• ")
      .replace(/<[^>]{1,200}>/g, " "),
  )
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function decodeEntities(value: string) {
  return value
    .replace(/&#x([0-9a-f]{1,6});/gi, (_, hex: string) => safeCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d{1,7});/g, (_, code: string) => safeCodePoint(Number(code)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function safeCodePoint(code: number) {
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return "";
  try {
    return String.fromCodePoint(code);
  } catch {
    return "";
  }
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
