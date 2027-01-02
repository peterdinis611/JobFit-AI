import { parseJsonSafe } from "@/lib/safe-json";
import { decodeEntities, htmlToText } from "@/lib/linkedin-job";

const MIN_JOB_TEXT = 80;
const MAX_JOB_TEXT = 20000;
const MAX_TITLE = 120;
const MAX_HTML = 1_500_000;

export const JOB_IMPORT_SOURCES =
  "LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, or Welcome to the Jungle";

export const INVALID_JOB_LINK = `Paste a job link from ${JOB_IMPORT_SOURCES}.`;

export type JobBoard =
  | "profesia"
  | "kariera"
  | "praca"
  | "jobs"
  | "startupjobs"
  | "indeed"
  | "wttj";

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
    isProfesiaHost(host) ||
    isKarieraHost(host) ||
    isPracaHost(host) ||
    host === "jobs.cz" ||
    host.endsWith(".jobs.cz") ||
    host === "startupjobs.cz" ||
    host.endsWith(".startupjobs.cz") ||
    isIndeedHost(host) ||
    isWttjHost(host)
  );
}

export function parseBoardJobInput(raw: string): BoardJobRef {
  const url = parseHttpsUrl(raw);
  if (!isJobBoardHost(url.hostname)) throw new Error(INVALID_JOB_LINK);

  const host = normalizeHost(url.hostname);
  if (isProfesiaHost(host)) return parseProfesia(url);
  if (isKarieraHost(host)) return parseKariera(url);
  if (isPracaHost(host)) return parsePraca(url);
  if (host === "jobs.cz" || host.endsWith(".jobs.cz")) return parseJobsCz(url);
  if (host === "startupjobs.cz" || host.endsWith(".startupjobs.cz")) {
    return parseStartupJobs(url);
  }
  if (isIndeedHost(host)) return parseIndeed(url);
  return parseWttj(url);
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

function parseKariera(url: URL): BoardJobRef {
  const match = url.pathname.match(
    /^\/pracovna-ponuka\/(\d{3,12})(?:\/[a-z0-9-]{0,180})?\/?$/i,
  );
  if (!match?.[1]) throw new Error(INVALID_JOB_LINK);
  const slug = url.pathname.replace(/\/$/, "");
  const sourceUrl = `https://kariera.zoznam.sk${slug}`;
  return {
    board: "kariera",
    jobId: match[1],
    sourceUrl,
    fetchUrl: sourceUrl,
  };
}

function parsePraca(url: URL): BoardJobRef {
  const profesia = url.pathname.match(
    /^\/(?:[a-z]{2}\/)?praca\/[^/]{1,160}\/O(\d{4,12})\/?$/i,
  );
  if (profesia?.[1]) {
    const path = url.pathname.replace(/\/$/, "");
    const sourceUrl = `https://www.profesia.sk${path}`;
    return {
      board: "profesia",
      jobId: profesia[1],
      sourceUrl,
      fetchUrl: sourceUrl,
    };
  }

  const sme = url.pathname.match(/^\/(?:ponuka|pozicia|detail)\/(\d{3,12})(?:\/[^/]{0,180})?\/?$/i);
  const numeric = url.pathname.match(/\/(\d{4,12})\/?$/);
  const jobId = sme?.[1] || numeric?.[1];
  if (!jobId) throw new Error(INVALID_JOB_LINK);

  const host = normalizeHost(url.hostname);
  const origin = host.endsWith("sme.sk") ? "https://praca.sme.sk" : "https://www.praca.sk";
  const sourceUrl = `${origin}${url.pathname.replace(/\/$/, "")}`;
  return {
    board: "praca",
    jobId,
    sourceUrl,
    fetchUrl: sourceUrl,
  };
}

function parseIndeed(url: URL): BoardJobRef {
  const jk = indeedJobKey(url);
  if (!jk) throw new Error(INVALID_JOB_LINK);
  const host = normalizeHost(url.hostname).replace(/^www\./, "");
  const sourceUrl = `https://${host}/viewjob?jk=${jk}`;
  return {
    board: "indeed",
    jobId: jk,
    sourceUrl,
    fetchUrl: sourceUrl,
  };
}

function parseWttj(url: URL): BoardJobRef {
  const match = url.pathname.match(
    /^\/([a-z]{2})\/companies\/([a-z0-9-]{1,120})\/jobs\/([a-z0-9_-]{1,200})\/?$/i,
  );
  if (!match?.[1] || !match[2] || !match[3]) throw new Error(INVALID_JOB_LINK);
  const sourceUrl = `https://www.welcometothejungle.com/${match[1].toLowerCase()}/companies/${match[2]}/jobs/${match[3]}`;
  return {
    board: "wttj",
    jobId: `${match[2]}/${match[3]}`,
    sourceUrl,
    fetchUrl: sourceUrl,
  };
}

function indeedJobKey(url: URL) {
  const fromQuery =
    url.searchParams.get("jk")?.trim() || url.searchParams.get("vjk")?.trim() || "";
  if (/^[a-z0-9]{8,32}$/i.test(fromQuery)) return fromQuery.toLowerCase();
  return null;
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
    sample.includes("nabídka není aktuální") ||
    sample.includes("this job has expired") ||
    sample.includes("cette offre n'est plus disponible")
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

  if (board === "kariera") {
    return {
      jobTitle: htmlToText(firstMatch(html, /<h1[^>]{0,200}>([\s\S]{0,400}?)<\/h1>/i)),
      company: htmlToText(innerHtmlByClass(html, "offer-company")),
      jobText: htmlToText(innerHtmlByClass(html, "offer-detail-content")),
    };
  }

  if (board === "indeed") {
    return {
      jobTitle: htmlToText(
        firstMatch(html, /<h1[^>]{0,200}>([\s\S]{0,400}?)<\/h1>/i) ||
          firstMatch(html, /data-testid=["']jobsearch-JobInfoHeader-title["'][^>]{0,200}>([\s\S]{0,400}?)<\//i),
      ),
      company: htmlToText(
        firstMatch(html, /data-testid=["']inlineHeader-companyName["'][^>]{0,200}>([\s\S]{0,200}?)<\//i),
      ),
      jobText: htmlToText(
        innerHtmlByClass(html, "jobsearch-JobComponent-description") ||
          firstMatch(html, /id=["']jobDescriptionText["'][^>]{0,200}>([\s\S]{0,20000}?)<\/div>/i),
      ),
    };
  }

  if (board === "praca") {
    return {
      jobTitle: htmlToText(firstMatch(html, /<h1[^>]{0,200}>([\s\S]{0,400}?)<\/h1>/i)),
      company: htmlToText(
        firstMatch(html, /Spoločnosť:\s*<\/strong>\s*<a[^>]{0,300}>([\s\S]{0,200}?)<\/a>/i),
      ),
      jobText: htmlToText(
        innerHtmlByClass(html, "se-offer-desc") || innerHtmlByClass(html, "job-description"),
      ),
    };
  }

  if (board === "wttj") {
    return {
      jobTitle: htmlToText(firstMatch(html, /<h1[^>]{0,200}>([\s\S]{0,400}?)<\/h1>/i)),
      company: htmlToText(
        firstMatch(html, /href=["']\/[a-z]{2}\/companies\/[^"']{1,160}["'][^>]{0,200}>([\s\S]{0,200}?)<\/a>/i),
      ),
      jobText: htmlToText(
        innerHtmlByClass(html, "sc-job-description") ||
          innerHtmlByClass(html, "job-description") ||
          firstMatch(html, /data-testid=["']job-section-description["'][^>]{0,200}>([\s\S]{0,20000}?)<\/(?:div|section)>/i),
      ),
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
    .replace(/\s+\|\s+Ponuka práce\s+\|\s+Kariera\.sk$/i, "")
    .replace(/\s+\|\s+Indeed.*$/i, "")
    .replace(/\s+\|\s+Welcome to the Jungle.*$/i, "")
    .replace(/\s+\|\s+Práca\.sk.*$/i, "")
    .replace(/\s+-\s+Detail pozice\s+\|\s+.+$/i, "")
    .trim();

  return {
    jobTitle: cleanedTitle.split("|")[0]?.trim() || cleanedTitle,
    company:
      board === "profesia" || board === "kariera"
        ? cleanedTitle.split("|").at(-1)?.trim() ?? ""
        : "",
    jobText: description === "..." ? "" : description,
  };
}

function isProfesiaHost(host: string) {
  return host === "profesia.sk" || host.endsWith(".profesia.sk");
}

function isKarieraHost(host: string) {
  return (
    host === "kariera.sk" ||
    host.endsWith(".kariera.sk") ||
    host === "kariera.zoznam.sk" ||
    host.endsWith(".kariera.zoznam.sk")
  );
}

function isPracaHost(host: string) {
  return (
    host === "praca.sk" ||
    host.endsWith(".praca.sk") ||
    host === "praca.sme.sk" ||
    host.endsWith(".praca.sme.sk")
  );
}

function isIndeedHost(host: string) {
  return host === "indeed.com" || host.endsWith(".indeed.com");
}

function isWttjHost(host: string) {
  return host === "welcometothejungle.com" || host.endsWith(".welcometothejungle.com");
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
  for (;;) {
    match = token.exec(html);
    if (!match) break;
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
