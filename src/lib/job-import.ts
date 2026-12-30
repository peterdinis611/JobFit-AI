import { parseBoardJobInput, storedBoardJobUrl, INVALID_JOB_LINK } from "@/lib/job-board";
import { fetchBoardJob } from "@/lib/job-board-fetch";
import { isLinkedInHost, isLinkedInShortHost, parseLinkedInJobInput, storedLinkedInJobUrl } from "@/lib/linkedin-job";
import { fetchLinkedInJob } from "@/lib/linkedin-job-fetch";

export type ImportedJob = {
  jobTitle: string;
  company: string;
  jobText: string;
  sourceUrl: string;
};

export function storedJobUrl(raw: string | null | undefined) {
  return storedLinkedInJobUrl(raw) || storedBoardJobUrl(raw);
}

export async function fetchImportedJob(rawUrl: string): Promise<ImportedJob> {
  const host = hostOf(rawUrl);
  if (host && (isLinkedInHost(host) || isLinkedInShortHost(host))) {
    const job = await fetchLinkedInJob(rawUrl);
    return {
      jobTitle: job.jobTitle,
      company: job.company,
      jobText: job.jobText,
      sourceUrl: job.sourceUrl,
    };
  }

  try {
    parseBoardJobInput(rawUrl);
  } catch {
    throw new Error(INVALID_JOB_LINK);
  }

  const job = await fetchBoardJob(rawUrl);
  return {
    jobTitle: job.jobTitle,
    company: job.company,
    jobText: job.jobText,
    sourceUrl: job.sourceUrl,
  };
}

export function assertImportableJobUrl(rawUrl: string) {
  const host = hostOf(rawUrl);
  if (host && (isLinkedInHost(host) || isLinkedInShortHost(host))) {
    parseLinkedInJobInput(rawUrl);
    return;
  }
  parseBoardJobInput(rawUrl);
}

function hostOf(raw: string) {
  try {
    return new URL(raw.trim()).hostname;
  } catch {
    return "";
  }
}
