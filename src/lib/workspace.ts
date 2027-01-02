import { cache } from "react";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { isDatabaseConfigured } from "@/server/db";
import { withUserScope, type UserDb } from "@/server/db/user-scope";
import {
  analyses as analysesTable,
  profiles,
  resumeRevisions,
  resumes,
} from "@/server/db/schema";
import {
  normalizeApplicationStatus,
  type ApplicationStatus,
} from "@/lib/application-status";
import { withDbRetry } from "@/lib/db-retry";
import { assertSafeUserId } from "@/lib/pdf-file";
import { isRecordId } from "@/lib/record-id";
import {
  deleteResumePdf,
  deleteUserResumeFiles,
  downloadResumePdf,
  isResumeStorageConfigured,
  uploadResumePdf,
} from "@/lib/resume/storage";
import { parseJsonSafe } from "@/lib/safe-json";
import { defaultFollowUpAt } from "@/lib/week-queue";
import { normalizeVerdict, type MatchResult, type Verdict } from "@/lib/match/score";
import {
  emptyJobSearchProfile,
  parseJobSearchProfile,
  type JobSearchProfile,
} from "@/lib/onboarding/profile";

function withUserDb<T>(userId: string, run: (db: UserDb) => Promise<T>) {
  return withDbRetry(() => withUserScope(userId, run));
}

export type StoredResume = {
  id: string;
  label: string;
  filename: string;
  text: string;
  mimeType: string;
  hasFile: boolean;
  updatedAt: string;
};

export type ResumeRevision = {
  id: string;
  resumeId: string;
  filename: string;
  text: string;
  source: string;
  note: string;
  createdAt: string;
};

export type AnalysisSummary = {
  id: string;
  jobTitle: string;
  company: string;
  jobUrl: string;
  score: number;
  verdict: Verdict;
  headline: string;
  status: ApplicationStatus;
  createdAt: string;
  appliedAt: string | null;
  followUpAt: string | null;
  interviewAt: string | null;
  deadlineAt: string | null;
};

export type StoredAnalysis = AnalysisSummary & {
  jobText: string;
  cvText: string;
  notes: string;
  resumeId: string | null;
  result: MatchResult;
};

export type AnalysisPageData = AnalysisSummary & {
  notes: string;
  resumeId: string | null;
  result: MatchResult;
  hasSources: boolean;
  otherId: string | null;
};

export type StoredResumeMeta = Omit<StoredResume, "text"> & {
  hasText: boolean;
};

export type ProfileSummary = {
  displayName: string;
  resume: StoredResume | null;
  resumes: StoredResume[];
  onboarding: JobSearchProfile;
};

export type DashboardProfileSummary = {
  displayName: string;
  resume: StoredResumeMeta | null;
  resumes: Array<{ id: string; label: string }>;
  onboarding: JobSearchProfile;
};

export type DashboardStats = {
  resumeName: string | null;
  analysisCount: number;
  averageScore: number | null;
  latest: AnalysisSummary | null;
};

export type ResumeFile = {
  filename: string;
  mimeType: string;
  bytes: Uint8Array | null;
  text: string;
  label: string;
};

type ResumeWrite = {
  filename: string;
  text: string;
  label?: string;
  mimeType?: string;
  fileBase64?: string;
  source?: string;
  note?: string;
  asNew?: boolean;
  resumeId?: string;
  clearFile?: boolean;
};

const dataDir = path.join(process.cwd(), ".data", "fits");

function filePath(userId: string) {
  assertSafeUserId(userId);
  return path.join(dataDir, `${userId}.json`);
}

type LocalResume = StoredResume & { fileBase64: string };

type LocalWorkspace = {
  displayName: string;
  activeResumeId: string | null;
  resumes: LocalResume[];
  revisions: ResumeRevision[];
  analyses: StoredAnalysis[];
  onboarding?: JobSearchProfile;
  cv?: StoredResume | null;
};

async function readLocal(userId: string): Promise<LocalWorkspace | null> {
  try {
    const raw = await readFile(filePath(userId), "utf8");
    const parsed = parseJsonSafe(raw) as LocalWorkspace;
    const resumesList = (parsed.resumes ?? []).map((item) => ({
      ...item,
      mimeType: item.mimeType || "",
      hasFile: Boolean(item.fileBase64),
      fileBase64: item.fileBase64 || "",
    }));
    if (!resumesList.length && parsed.cv?.text) {
      const id = parsed.cv.id || crypto.randomUUID();
      resumesList.push({
        id,
        label: parsed.cv.label || "Resume",
        filename: parsed.cv.filename,
        text: parsed.cv.text,
        mimeType: "",
        hasFile: false,
        fileBase64: "",
        updatedAt: parsed.cv.updatedAt,
      });
    }
    return {
      displayName: parsed.displayName,
      activeResumeId: parsed.activeResumeId ?? resumesList[0]?.id ?? null,
      resumes: resumesList,
      onboarding: parseJobSearchProfile(parsed.onboarding),
      revisions: parsed.revisions ?? [],
      analyses: parsed.analyses.map((item) => ({
        ...item,
        jobUrl: item.jobUrl ?? "",
        verdict: normalizeVerdict(item.verdict),
        status: normalizeApplicationStatus(item.status),
        notes: item.notes ?? "",
        appliedAt: item.appliedAt ?? null,
        followUpAt: item.followUpAt ?? null,
        interviewAt: item.interviewAt ?? null,
        deadlineAt: item.deadlineAt ?? null,
        resumeId: item.resumeId ?? null,
      })),
    };
  } catch {
    return null;
  }
}

async function writeLocal(userId: string, workspace: LocalWorkspace) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(filePath(userId), JSON.stringify(workspace, null, 2));
}

function emptyWorkspace(displayName: string): LocalWorkspace {
  return {
    displayName,
    activeResumeId: null,
    resumes: [],
    revisions: [],
    analyses: [],
    onboarding: emptyJobSearchProfile(),
  };
}

function toResume(row: {
  id: string;
  label: string;
  filename: string;
  text: string;
  fileMime: string;
  fileBase64?: string;
  hasFile?: boolean;
  updatedAt: Date | string;
}): StoredResume {
  return {
    id: row.id,
    label: row.label || "Resume",
    filename: row.filename || "Resume",
    text: row.text,
    mimeType: row.fileMime,
    hasFile: row.hasFile ?? Boolean(row.fileBase64),
    updatedAt:
      typeof row.updatedAt === "string" ? row.updatedAt : row.updatedAt.toISOString(),
  };
}

function toSummary(row: {
  id: string;
  jobTitle: string;
  company: string;
  jobUrl?: string | null;
  score: number;
  verdict: string;
  headline?: string | null;
  result?: MatchResult;
  status?: string | null;
  createdAt: Date | string;
  appliedAt?: Date | string | null;
  followUpAt?: Date | string | null;
  interviewAt?: Date | string | null;
  deadlineAt?: Date | string | null;
}): AnalysisSummary {
  return {
    id: row.id,
    jobTitle: row.jobTitle,
    company: row.company,
    jobUrl: row.jobUrl ?? "",
    score: row.score,
    verdict: normalizeVerdict(row.verdict),
    headline: row.headline || row.result?.headline || "",
    status: normalizeApplicationStatus(row.status),
    createdAt:
      typeof row.createdAt === "string" ? row.createdAt : row.createdAt.toISOString(),
    appliedAt: isoOrNull(row.appliedAt),
    followUpAt: isoOrNull(row.followUpAt),
    interviewAt: isoOrNull(row.interviewAt),
    deadlineAt: isoOrNull(row.deadlineAt),
  };
}

function isoOrNull(value: Date | string | null | undefined) {
  if (!value) return null;
  return typeof value === "string" ? value : value.toISOString();
}

async function syncActiveProfile(userId: string, resume: StoredResume | null) {
  await withUserDb(userId, (db) =>
    db
      .update(profiles)
      .set({
        activeResumeId: resume?.id ?? null,
        cvFilename: resume?.filename ?? "",
        cvText: resume?.text ?? "",
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, userId)),
  );
}

async function ensureDatabaseProfile(userId: string, displayName: string) {
  const name = displayName.normalize("NFKC").trim().replace(/\s+/g, " ").slice(0, 80) || "You";
  await withUserDb(userId, async (db) => {
    await db
      .insert(profiles)
      .values({ id: userId, displayName: name })
      .onConflictDoNothing();
    const [profile] = await db
      .select({
        cvFilename: profiles.cvFilename,
        cvText: profiles.cvText,
        activeResumeId: profiles.activeResumeId,
      })
      .from(profiles)
      .where(eq(profiles.id, userId))
      .limit(1);
    if (!profile || profile.activeResumeId) return;

    const existing = await db
      .select({ id: resumes.id })
      .from(resumes)
      .where(eq(resumes.userId, userId))
      .limit(1);

    if (!existing.length && profile.cvText.length >= 80) {
      const [created] = await db
        .insert(resumes)
        .values({
          userId,
          label: "Resume",
          filename: profile.cvFilename || "Resume",
          text: profile.cvText,
        })
        .returning({ id: resumes.id });
      await db
        .update(profiles)
        .set({ activeResumeId: created.id })
        .where(eq(profiles.id, userId));
      await db.insert(resumeRevisions).values({
        resumeId: created.id,
        userId,
        filename: profile.cvFilename || "Resume",
        text: profile.cvText,
        source: "migrate",
        note: "Imported from the previous saved resume.",
      });
      return;
    }

    if (!profile.activeResumeId && existing[0]) {
      await db
        .update(profiles)
        .set({ activeResumeId: existing[0].id })
        .where(eq(profiles.id, userId));
    }
  });
}

async function ensureProfileUncached(userId: string, displayName: string) {
  if (isDatabaseConfigured()) {
    await ensureDatabaseProfile(userId, displayName);
    return;
  }

  const current = await readLocal(userId);
  if (!current) {
    const legacy = path.join(process.cwd(), ".data", "sedi", `${userId}.json`);
    try {
      const raw = await readFile(legacy, "utf8");
      await writeLocal(userId, parseJsonSafe(raw) as LocalWorkspace);
      return;
    } catch {
      await writeLocal(userId, emptyWorkspace(displayName));
    }
  }
}

export const ensureProfile = cache(ensureProfileUncached);

const resumeHasFile = sql<boolean>`(${resumes.fileMime} <> '')`;

const resumeSummaryColumns = {
  id: resumes.id,
  label: resumes.label,
  filename: resumes.filename,
  text: resumes.text,
  fileMime: resumes.fileMime,
  hasFile: resumeHasFile,
  updatedAt: resumes.updatedAt,
};

const analysisListColumns = {
  id: analysesTable.id,
  jobTitle: analysesTable.jobTitle,
  company: analysesTable.company,
  jobUrl: analysesTable.jobUrl,
  score: analysesTable.score,
  verdict: analysesTable.verdict,
  headline: sql<string>`coalesce(${analysesTable.result}->>'headline', '')`,
  status: analysesTable.status,
  createdAt: analysesTable.createdAt,
  appliedAt: analysesTable.appliedAt,
  followUpAt: analysesTable.followUpAt,
  interviewAt: analysesTable.interviewAt,
  deadlineAt: analysesTable.deadlineAt,
};

export type WorkspaceIndex = {
  displayName: string;
  resume: StoredResumeMeta | null;
  resumes: Array<{ id: string; label: string }>;
  onboarding: JobSearchProfile;
  analyses: AnalysisSummary[];
};

export async function listResumes(userId: string): Promise<StoredResume[]> {
  if (isDatabaseConfigured()) {
    const rows = await withUserDb(userId, (db) =>
      db
        .select(resumeSummaryColumns)
        .from(resumes)
        .where(eq(resumes.userId, userId))
        .orderBy(desc(resumes.updatedAt)),
    );
    return rows.map(toResume);
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  return workspace.resumes.map((resume) => ({
    id: resume.id,
    label: resume.label,
    filename: resume.filename,
    text: resume.text,
    mimeType: resume.mimeType,
    hasFile: resume.hasFile,
    updatedAt: resume.updatedAt,
  }));
}

export async function getDisplayName(userId: string): Promise<string> {
  if (isDatabaseConfigured()) {
    const index = await readWorkspaceIndex(userId);
    return index.displayName;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  return workspace.displayName || "You";
}

async function readWorkspaceIndexUncached(userId: string): Promise<WorkspaceIndex> {
  if (!isDatabaseConfigured()) {
    const profile = await getDashboardProfile(userId);
    return {
      displayName: profile.displayName,
      resume: profile.resume,
      resumes: profile.resumes,
      onboarding: profile.onboarding,
      analyses: await listAnalyses(userId),
    };
  }

  const snapshot = await withUserDb(userId, async (db) => {
    const [profileRows, resumeRows, analysisRows] = await Promise.all([
      db
        .select({
          displayName: profiles.displayName,
          activeResumeId: profiles.activeResumeId,
          onboarding: profiles.onboarding,
        })
        .from(profiles)
        .where(eq(profiles.id, userId))
        .limit(1),
      db
        .select({
          id: resumes.id,
          label: resumes.label,
          filename: resumes.filename,
          fileMime: resumes.fileMime,
          hasFile: resumeHasFile,
          hasText: sql<boolean>`(${resumes.text} <> '')`,
          updatedAt: resumes.updatedAt,
        })
        .from(resumes)
        .where(eq(resumes.userId, userId))
        .orderBy(desc(resumes.updatedAt)),
      db
        .select(analysisListColumns)
        .from(analysesTable)
        .where(eq(analysesTable.userId, userId))
        .orderBy(desc(analysesTable.createdAt)),
    ]);
    return { profileRows, resumeRows, analysisRows };
  });

  const profile = snapshot.profileRows[0];
  const resumeRows = snapshot.resumeRows;
  if (!profile) {
    await ensureDatabaseProfile(userId, "You");
    return readWorkspaceIndexUncached(userId);
  }

  const items: StoredResumeMeta[] = resumeRows.map((row) => ({
    id: row.id,
    label: row.label,
    filename: row.filename,
    mimeType: row.fileMime,
    hasFile: row.hasFile,
    hasText: row.hasText,
    updatedAt: row.updatedAt.toISOString(),
  }));
  const active = items.find((item) => item.id === profile.activeResumeId) ?? items[0] ?? null;

  return {
    displayName: profile.displayName || "You",
    resume: active,
    resumes: items.map((item) => ({ id: item.id, label: item.label })),
    onboarding: parseJobSearchProfile(profile.onboarding),
    analyses: snapshot.analysisRows.map(toSummary),
  };
}

export const readWorkspaceIndex = cache(readWorkspaceIndexUncached);

export async function getDashboardProfile(
  userId: string,
): Promise<DashboardProfileSummary> {
  if (isDatabaseConfigured()) {
    const index = await readWorkspaceIndex(userId);
    return {
      displayName: index.displayName,
      resume: index.resume,
      resumes: index.resumes,
      onboarding: index.onboarding,
    };
  }

  const full = await getProfile(userId);
  return {
    displayName: full.displayName,
    resume: full.resume
      ? {
          id: full.resume.id,
          label: full.resume.label,
          filename: full.resume.filename,
          mimeType: full.resume.mimeType,
          hasFile: full.resume.hasFile,
          hasText: Boolean(full.resume.text),
          updatedAt: full.resume.updatedAt,
        }
      : null,
    resumes: full.resumes.map((item) => ({ id: item.id, label: item.label })),
    onboarding: full.onboarding,
  };
}

async function readProfileAndResumes(userId: string) {
  return withUserDb(userId, async (db) => {
    const [profileRows, resumeRows] = await Promise.all([
      db
        .select({
          displayName: profiles.displayName,
          activeResumeId: profiles.activeResumeId,
          onboarding: profiles.onboarding,
        })
        .from(profiles)
        .where(eq(profiles.id, userId))
        .limit(1),
      db
        .select(resumeSummaryColumns)
        .from(resumes)
        .where(eq(resumes.userId, userId))
        .orderBy(desc(resumes.updatedAt)),
    ]);
    return { profileRows, items: resumeRows.map(toResume) };
  });
}

export async function getProfile(userId: string): Promise<ProfileSummary> {
  if (isDatabaseConfigured()) {
    const { profileRows, items } = await readProfileAndResumes(userId);

    let profile = profileRows[0];
    if (!profile) {
      await ensureDatabaseProfile(userId, "You");
      const [created] = await withUserDb(userId, (db) =>
        db
          .select({
            displayName: profiles.displayName,
            activeResumeId: profiles.activeResumeId,
            onboarding: profiles.onboarding,
          })
          .from(profiles)
          .where(eq(profiles.id, userId))
          .limit(1),
      );
      profile = created;
      if (profile && !profile.activeResumeId) {
        const refreshed = await listResumes(userId);
        const active = refreshed[0] ?? null;
        return {
          displayName: profile.displayName || "You",
          resume: active,
          resumes: refreshed,
          onboarding: parseJobSearchProfile(profile.onboarding),
        };
      }
    }

    const active =
      items.find((item) => item.id === profile?.activeResumeId) ?? items[0] ?? null;
    return {
      displayName: profile?.displayName || "You",
      resume: active,
      resumes: items,
      onboarding: parseJobSearchProfile(profile?.onboarding),
    };
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const items = workspace.resumes.map((resume) => ({
    id: resume.id,
    label: resume.label,
    filename: resume.filename,
    text: resume.text,
    mimeType: resume.mimeType,
    hasFile: resume.hasFile,
    updatedAt: resume.updatedAt,
  }));
  const active =
    items.find((item) => item.id === workspace.activeResumeId) ?? items[0] ?? null;
  return {
    displayName: workspace.displayName,
    resume: active,
    resumes: items,
    onboarding: parseJobSearchProfile(workspace.onboarding),
  };
}

export async function getResume(userId: string, resumeId: string) {
  if (!isRecordId(resumeId)) return null;
  if (isDatabaseConfigured()) {
    const [row] = await withUserDb(userId, (db) =>
      db
        .select(resumeSummaryColumns)
        .from(resumes)
        .where(and(eq(resumes.userId, userId), eq(resumes.id, resumeId)))
        .limit(1),
    );
    return row ? toResume(row) : null;
  }

  const items = await listResumes(userId);
  return items.find((item) => item.id === resumeId) ?? null;
}

export async function getResumePdfPayload(userId: string, resumeId: string) {
  if (!isRecordId(resumeId)) return null;

  let file: ResumeFile | null = null;
  let source = "";
  if (isDatabaseConfigured()) {
    const snapshot = await withUserDb(userId, async (db) => {
      const [row] = await db
        .select({
          filename: resumes.filename,
          fileMime: resumes.fileMime,
          fileBase64: resumes.fileBase64,
          text: resumes.text,
          label: resumes.label,
        })
        .from(resumes)
        .where(and(eq(resumes.userId, userId), eq(resumes.id, resumeId)))
        .limit(1);
      const [latest] = await db
        .select({ source: resumeRevisions.source })
        .from(resumeRevisions)
        .where(and(eq(resumeRevisions.userId, userId), eq(resumeRevisions.resumeId, resumeId)))
        .orderBy(desc(resumeRevisions.createdAt))
        .limit(1);
      return { row, source: latest?.source ?? "" };
    });
    if (!snapshot.row) return null;
    const stored = snapshot.row.fileBase64
      ? Uint8Array.from(Buffer.from(snapshot.row.fileBase64, "base64"))
      : null;
    const bytes =
      stored ??
      (snapshot.row.fileMime === "application/pdf" && isResumeStorageConfigured()
        ? await downloadResumePdf(userId, resumeId)
        : null);
    file = {
      filename: snapshot.row.filename || "resume",
      mimeType: snapshot.row.fileMime,
      bytes,
      text: snapshot.row.text,
      label: snapshot.row.label,
    };
    source = snapshot.source;
  } else {
    file = await getResumeFile(userId, resumeId);
    if (!file) return null;
    const revisions = await listResumeRevisions(userId, resumeId);
    source = revisions[0]?.source ?? "";
  }
  if (!file) return null;
  return { file, source };
}

export async function getResumeFile(userId: string, resumeId: string): Promise<ResumeFile | null> {
  if (!isRecordId(resumeId)) return null;
  if (isDatabaseConfigured()) {
    const [row] = await withUserDb(userId, (db) =>
      db
        .select({
          filename: resumes.filename,
          fileMime: resumes.fileMime,
          fileBase64: resumes.fileBase64,
          text: resumes.text,
          label: resumes.label,
        })
        .from(resumes)
        .where(and(eq(resumes.userId, userId), eq(resumes.id, resumeId)))
        .limit(1),
    );
    if (!row) return null;
    const stored = row.fileBase64 ? Uint8Array.from(Buffer.from(row.fileBase64, "base64")) : null;
    const bytes =
      stored ??
      (row.fileMime === "application/pdf" && isResumeStorageConfigured()
        ? await downloadResumePdf(userId, resumeId)
        : null);
    return {
      filename: row.filename || "resume",
      mimeType: row.fileMime,
      bytes,
      text: row.text,
      label: row.label,
    };
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const row = workspace.resumes.find((item) => item.id === resumeId);
  if (!row) return null;
  return {
    filename: row.filename || "resume",
    mimeType: row.mimeType,
    bytes: row.fileBase64 ? Uint8Array.from(Buffer.from(row.fileBase64, "base64")) : null,
    text: row.text,
    label: row.label,
  };
}

export async function listResumeRevisions(userId: string, resumeId: string) {
  if (!isRecordId(resumeId)) return [];
  if (isDatabaseConfigured()) {
    const rows = await withUserDb(userId, (db) =>
      db
        .select({
          id: resumeRevisions.id,
          resumeId: resumeRevisions.resumeId,
          filename: resumeRevisions.filename,
          text: resumeRevisions.text,
          source: resumeRevisions.source,
          note: resumeRevisions.note,
          createdAt: resumeRevisions.createdAt,
        })
        .from(resumeRevisions)
        .where(and(eq(resumeRevisions.userId, userId), eq(resumeRevisions.resumeId, resumeId)))
        .orderBy(desc(resumeRevisions.createdAt))
        .limit(30),
    );
    return rows.map((row) => ({
      id: row.id,
      resumeId: row.resumeId,
      filename: row.filename,
      text: row.text,
      source: row.source,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
    })) satisfies ResumeRevision[];
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  return workspace.revisions
    .filter((item) => item.resumeId === resumeId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listAnalyses(userId: string): Promise<AnalysisSummary[]> {
  if (isDatabaseConfigured()) {
    const index = await readWorkspaceIndex(userId);
    return index.analyses;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  return workspace.analyses.map(toSummary);
}

export function dashboardStatsFrom(
  profile: { resume: { label: string; filename: string } | null },
  items: AnalysisSummary[],
): DashboardStats {
  const averageScore = items.length
    ? Math.round(items.reduce((sum, item) => sum + item.score, 0) / items.length)
    : null;
  return {
    resumeName: profile.resume?.label || profile.resume?.filename || null,
    analysisCount: items.length,
    averageScore,
    latest: items[0] ?? null,
  };
}

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const [profile, items] = await Promise.all([
    getDashboardProfile(userId),
    listAnalyses(userId),
  ]);
  return dashboardStatsFrom(profile, items);
}

export async function getAnalysis(userId: string, id: string) {
  if (!isRecordId(id)) return null;
  if (isDatabaseConfigured()) {
    const [row] = await withUserDb(userId, (db) =>
      db
        .select()
        .from(analysesTable)
        .where(and(eq(analysesTable.userId, userId), eq(analysesTable.id, id)))
        .limit(1),
    );
    if (!row) return null;
    return {
      ...toSummary(row),
      jobText: row.jobText,
      cvText: row.cvText,
      notes: row.notes,
      resumeId: row.resumeId,
      result: row.result,
    } satisfies StoredAnalysis;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  return workspace.analyses.find((item) => item.id === id) ?? null;
}

export async function getAnalysisPage(userId: string, id: string): Promise<AnalysisPageData | null> {
  if (!isRecordId(id)) return null;
  if (isDatabaseConfigured()) {
    return withUserDb(userId, async (db) => {
      const [[row], [other]] = await Promise.all([
        db
          .select({
            id: analysesTable.id,
            jobTitle: analysesTable.jobTitle,
            company: analysesTable.company,
            jobUrl: analysesTable.jobUrl,
            score: analysesTable.score,
            verdict: analysesTable.verdict,
            status: analysesTable.status,
            notes: analysesTable.notes,
            appliedAt: analysesTable.appliedAt,
            followUpAt: analysesTable.followUpAt,
            interviewAt: analysesTable.interviewAt,
            deadlineAt: analysesTable.deadlineAt,
            resumeId: analysesTable.resumeId,
            result: analysesTable.result,
            createdAt: analysesTable.createdAt,
            jobLen: sql<number>`length(${analysesTable.jobText})`,
            cvLen: sql<number>`length(${analysesTable.cvText})`,
          })
          .from(analysesTable)
          .where(and(eq(analysesTable.userId, userId), eq(analysesTable.id, id)))
          .limit(1),
        db
          .select({ id: analysesTable.id })
          .from(analysesTable)
          .where(and(eq(analysesTable.userId, userId), ne(analysesTable.id, id)))
          .orderBy(desc(analysesTable.createdAt))
          .limit(1),
      ]);
      if (!row) return null;
      return {
        ...toSummary(row),
        notes: row.notes,
        resumeId: row.resumeId,
        result: row.result,
        hasSources: Number(row.jobLen) > 0 || Number(row.cvLen) > 0,
        otherId: other?.id ?? null,
      } satisfies AnalysisPageData;
    });
  }

  const analysis = await getAnalysis(userId, id);
  if (!analysis) return null;
  const others = await listAnalyses(userId);
  return {
    ...analysis,
    hasSources: Boolean(analysis.cvText || analysis.jobText),
    otherId: others.find((item) => item.id !== analysis.id)?.id ?? null,
  };
}

export type ResumeWorkspace = {
  profile: ProfileSummary;
  analyses: AnalysisSummary[];
  revisions: ResumeRevision[];
  latestDetail: AnalysisPageData | null;
};

export async function getResumeWorkspace(userId: string): Promise<ResumeWorkspace> {
  if (!isDatabaseConfigured()) {
    const [profile, analyses] = await Promise.all([getProfile(userId), listAnalyses(userId)]);
    const resume = profile.resume;
    const latest = analyses[0] ?? null;
    const [revisions, latestDetail] = await Promise.all([
      resume ? listResumeRevisions(userId, resume.id) : Promise.resolve([]),
      latest ? getAnalysisPage(userId, latest.id) : Promise.resolve(null),
    ]);
    return { profile, analyses, revisions, latestDetail };
  }

  const snapshot = await withUserDb(userId, async (db) => {
    const [profileRows, resumeRows, analysisRows] = await Promise.all([
      db
        .select({
          displayName: profiles.displayName,
          activeResumeId: profiles.activeResumeId,
          onboarding: profiles.onboarding,
        })
        .from(profiles)
        .where(eq(profiles.id, userId))
        .limit(1),
      db
        .select(resumeSummaryColumns)
        .from(resumes)
        .where(eq(resumes.userId, userId))
        .orderBy(desc(resumes.updatedAt)),
      db
        .select(analysisListColumns)
        .from(analysesTable)
        .where(eq(analysesTable.userId, userId))
        .orderBy(desc(analysesTable.createdAt)),
    ]);

    const items = resumeRows.map(toResume);
    const profile = profileRows[0];
    const active =
      items.find((item) => item.id === profile?.activeResumeId) ?? items[0] ?? null;
    const latest = analysisRows[0] ?? null;

    const [revisionRows, detailRows, otherRows] = await Promise.all([
      active
        ? db
            .select({
              id: resumeRevisions.id,
              resumeId: resumeRevisions.resumeId,
              filename: resumeRevisions.filename,
              text: resumeRevisions.text,
              source: resumeRevisions.source,
              note: resumeRevisions.note,
              createdAt: resumeRevisions.createdAt,
            })
            .from(resumeRevisions)
            .where(and(eq(resumeRevisions.userId, userId), eq(resumeRevisions.resumeId, active.id)))
            .orderBy(desc(resumeRevisions.createdAt))
            .limit(30)
        : Promise.resolve([]),
      latest
        ? db
            .select({
              id: analysesTable.id,
              jobTitle: analysesTable.jobTitle,
              company: analysesTable.company,
              jobUrl: analysesTable.jobUrl,
              score: analysesTable.score,
              verdict: analysesTable.verdict,
              status: analysesTable.status,
              notes: analysesTable.notes,
              appliedAt: analysesTable.appliedAt,
              followUpAt: analysesTable.followUpAt,
              interviewAt: analysesTable.interviewAt,
              deadlineAt: analysesTable.deadlineAt,
              resumeId: analysesTable.resumeId,
              result: analysesTable.result,
              createdAt: analysesTable.createdAt,
              jobLen: sql<number>`length(${analysesTable.jobText})`,
              cvLen: sql<number>`length(${analysesTable.cvText})`,
            })
            .from(analysesTable)
            .where(and(eq(analysesTable.userId, userId), eq(analysesTable.id, latest.id)))
            .limit(1)
        : Promise.resolve([]),
      latest
        ? db
            .select({ id: analysesTable.id })
            .from(analysesTable)
            .where(and(eq(analysesTable.userId, userId), ne(analysesTable.id, latest.id)))
            .orderBy(desc(analysesTable.createdAt))
            .limit(1)
        : Promise.resolve([]),
    ]);

    return { profile, items, analysisRows, revisionRows, detailRows, otherRows };
  });

  if (!snapshot.profile) {
    await ensureDatabaseProfile(userId, "You");
    return getResumeWorkspace(userId);
  }

  const analysisSummaries = snapshot.analysisRows.map(toSummary);
  const detail = snapshot.detailRows[0];
  return {
    profile: {
      displayName: snapshot.profile.displayName || "You",
      resume: snapshot.items.find((item) => item.id === snapshot.profile?.activeResumeId) ?? snapshot.items[0] ?? null,
      resumes: snapshot.items,
      onboarding: parseJobSearchProfile(snapshot.profile.onboarding),
    },
    analyses: analysisSummaries,
    revisions: snapshot.revisionRows.map((row) => ({
      id: row.id,
      resumeId: row.resumeId,
      filename: row.filename,
      text: row.text,
      source: row.source,
      note: row.note,
      createdAt: row.createdAt.toISOString(),
    })),
    latestDetail: detail
      ? {
          ...toSummary(detail),
          notes: detail.notes,
          resumeId: detail.resumeId,
          result: detail.result,
          hasSources: Number(detail.jobLen) > 0 || Number(detail.cvLen) > 0,
          otherId: snapshot.otherRows[0]?.id ?? null,
        }
      : null,
  };
}

export async function saveResume(userId: string, resume: ResumeWrite) {
  const updatedAt = new Date();
  const label = resume.label?.trim() || "Resume";
  if (resume.resumeId && !isRecordId(resume.resumeId)) {
    throw new Error("That resume is no longer available.");
  }
  if (isDatabaseConfigured()) {
    await ensureProfile(userId, "You");
    const profile = await getProfile(userId);
    const targetId = resume.asNew ? null : resume.resumeId || profile.resume?.id || null;
    if (targetId && !isRecordId(targetId)) {
      throw new Error("That resume is no longer available.");
    }

    const useStorage = Boolean(resume.fileBase64) && isResumeStorageConfigured();
    const storedBase64 = useStorage ? "" : resume.fileBase64;
    const pdfBytes =
      useStorage && resume.fileBase64
        ? Uint8Array.from(Buffer.from(resume.fileBase64, "base64"))
        : null;
    let savedId = targetId;
    const createdNew = !targetId;
    if (targetId && pdfBytes) {
      await uploadResumePdf(userId, targetId, pdfBytes);
    }
    if (targetId) {
      await withUserDb(userId, (db) =>
        db
          .update(resumes)
          .set({
            label: resume.label?.trim() || undefined,
            filename: resume.filename,
            text: resume.text,
            fileMime: resume.clearFile ? "" : resume.fileBase64 ? resume.mimeType || "" : undefined,
            fileBase64: resume.clearFile ? "" : storedBase64 ?? undefined,
            updatedAt,
          })
          .where(and(eq(resumes.userId, userId), eq(resumes.id, targetId))),
      );
    } else {
      const [created] = await withUserDb(userId, (db) =>
        db
          .insert(resumes)
          .values({
            userId,
            label,
            filename: resume.filename,
            text: resume.text,
            fileMime: resume.mimeType || "",
            fileBase64: storedBase64 || "",
            updatedAt,
          })
          .returning({ id: resumes.id }),
      );
      savedId = created.id;
    }

    if (!savedId) throw new Error("The resume could not be saved.");
    if (createdNew && pdfBytes) {
      try {
        await uploadResumePdf(userId, savedId, pdfBytes);
      } catch (error) {
        await withUserDb(userId, (db) =>
          db.delete(resumes).where(and(eq(resumes.userId, userId), eq(resumes.id, savedId))),
        );
        throw error;
      }
    }
    await withUserDb(userId, (db) =>
      db.insert(resumeRevisions).values({
        resumeId: savedId,
        userId,
        filename: resume.filename,
        text: resume.text,
        source: resume.source || "save",
        note: resume.note || "",
      }),
    );
    const saved = await getResume(userId, savedId);
    await syncActiveProfile(userId, saved);
    return savedId;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const targetId = resume.asNew ? null : resume.resumeId || workspace.activeResumeId;
  const current = workspace.resumes.find((item) => item.id === targetId);
  const next: LocalResume = {
    id: current?.id ?? crypto.randomUUID(),
    label: resume.label?.trim() || current?.label || "Resume",
    filename: resume.filename,
    text: resume.text,
    mimeType: resume.clearFile ? "" : resume.fileBase64 ? resume.mimeType || "" : current?.mimeType || "",
    hasFile: resume.clearFile ? false : Boolean(resume.fileBase64 || current?.fileBase64),
    fileBase64: resume.clearFile ? "" : resume.fileBase64 ?? current?.fileBase64 ?? "",
    updatedAt: updatedAt.toISOString(),
  };
  workspace.resumes = [next, ...workspace.resumes.filter((item) => item.id !== next.id)];
  workspace.activeResumeId = next.id;
  workspace.revisions.unshift({
    id: crypto.randomUUID(),
    resumeId: next.id,
    filename: next.filename,
    text: next.text,
    source: resume.source || "save",
    note: resume.note || "",
    createdAt: updatedAt.toISOString(),
  });
  await writeLocal(userId, workspace);
  return next.id;
}

export async function setActiveResume(userId: string, resumeId: string) {
  const resume = await getResume(userId, resumeId);
  if (!resume) throw new Error("That resume is not in this workspace.");
  if (isDatabaseConfigured()) {
    await syncActiveProfile(userId, resume);
    return;
  }
  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  workspace.activeResumeId = resume.id;
  await writeLocal(userId, workspace);
}

export async function deleteResume(userId: string, resumeId: string) {
  if (!isRecordId(resumeId)) {
    throw new Error("That resume is no longer available.");
  }

  if (isDatabaseConfigured()) {
    const remaining = await withUserDb(userId, async (db) => {
      const deleted = await db
        .delete(resumes)
        .where(and(eq(resumes.userId, userId), eq(resumes.id, resumeId)))
        .returning({ id: resumes.id });
      if (!deleted.length) return null;

      const [profile] = await db
        .select({ activeResumeId: profiles.activeResumeId })
        .from(profiles)
        .where(eq(profiles.id, userId))
        .limit(1);

      const nextRows = await db
        .select(resumeSummaryColumns)
        .from(resumes)
        .where(eq(resumes.userId, userId))
        .orderBy(desc(resumes.updatedAt));

      const next =
        nextRows.find((row) => row.id === profile?.activeResumeId) ?? nextRows[0] ?? null;

      await db
        .update(profiles)
        .set({
          activeResumeId: next?.id ?? null,
          cvFilename: next?.filename ?? "",
          cvText: next?.text ?? "",
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, userId));

      return nextRows.map((row) => row.id);
    });

    if (!remaining) throw new Error("That resume is no longer available.");
    await deleteResumePdf(userId, resumeId);
    return;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const nextResumes = workspace.resumes.filter((item) => item.id !== resumeId);
  if (nextResumes.length === workspace.resumes.length) {
    throw new Error("That resume is no longer available.");
  }
  workspace.resumes = nextResumes;
  workspace.revisions = workspace.revisions.filter((item) => item.resumeId !== resumeId);
  const next =
    nextResumes.find((item) => item.id === workspace.activeResumeId) ?? nextResumes[0] ?? null;
  workspace.activeResumeId = next?.id ?? null;
  workspace.cv = next
    ? {
        id: next.id,
        label: next.label,
        filename: next.filename,
        text: next.text,
        mimeType: next.mimeType,
        hasFile: next.hasFile,
        updatedAt: next.updatedAt,
      }
    : null;
  await writeLocal(userId, workspace);
}

export async function renameResume(userId: string, resumeId: string, label: string) {
  const nextLabel = label.trim() || "Resume";
  if (!isRecordId(resumeId)) {
    throw new Error("That resume is no longer available.");
  }
  if (isDatabaseConfigured()) {
    await withUserDb(userId, (db) =>
      db
        .update(resumes)
        .set({ label: nextLabel, updatedAt: new Date() })
        .where(and(eq(resumes.userId, userId), eq(resumes.id, resumeId))),
    );
    return;
  }
  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  workspace.resumes = workspace.resumes.map((item) =>
    item.id === resumeId ? { ...item, label: nextLabel } : item,
  );
  await writeLocal(userId, workspace);
}

export async function restoreResumeRevision(userId: string, revisionId: string) {
  if (!isRecordId(revisionId)) {
    throw new Error("That revision is not available.");
  }
  if (isDatabaseConfigured()) {
    const [revision] = await withUserDb(userId, (db) =>
      db
        .select()
        .from(resumeRevisions)
        .where(and(eq(resumeRevisions.userId, userId), eq(resumeRevisions.id, revisionId)))
        .limit(1),
    );
    if (!revision) throw new Error("That revision is not available.");
    await saveResume(userId, {
      resumeId: revision.resumeId,
      filename: revision.filename,
      text: revision.text,
      source: "restore",
      note: "Restored an earlier version.",
    });
    return revision.resumeId;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const revision = workspace.revisions.find((item) => item.id === revisionId);
  if (!revision) throw new Error("That revision is not available.");
  await saveResume(userId, {
    resumeId: revision.resumeId,
    filename: revision.filename,
    text: revision.text,
    source: "restore",
    note: "Restored an earlier version.",
  });
  return revision.resumeId;
}

export async function saveAnalysis(
  userId: string,
  analysis: Omit<
    StoredAnalysis,
    | "id"
    | "createdAt"
    | "headline"
    | "status"
    | "notes"
    | "appliedAt"
    | "followUpAt"
    | "interviewAt"
    | "deadlineAt"
    | "jobUrl"
  > & {
    jobUrl?: string;
    status?: ApplicationStatus;
    notes?: string;
    appliedAt?: string | null;
    followUpAt?: string | null;
    interviewAt?: string | null;
    deadlineAt?: string | null;
  },
) {
  const createdAt = new Date();
  if (analysis.resumeId && !isRecordId(analysis.resumeId)) {
    throw new Error("That resume is no longer available.");
  }
  if (isDatabaseConfigured()) {
    await ensureProfile(userId, "You");
    const [row] = await withUserDb(userId, (db) =>
      db
        .insert(analysesTable)
        .values({
          userId,
          resumeId: analysis.resumeId,
          jobTitle: analysis.jobTitle,
          company: analysis.company,
          jobUrl: analysis.jobUrl ?? "",
          jobText: analysis.jobText,
          cvText: analysis.cvText,
          score: analysis.score,
          verdict: analysis.verdict,
          result: analysis.result,
          status: analysis.status ?? "saved",
          notes: analysis.notes ?? "",
          createdAt,
        })
        .returning({ id: analysesTable.id }),
    );
    return row.id;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const id = crypto.randomUUID();
  workspace.analyses.unshift({
    ...analysis,
    id,
    jobUrl: analysis.jobUrl ?? "",
    headline: analysis.result.headline,
    status: analysis.status ?? "saved",
    notes: analysis.notes ?? "",
    appliedAt: analysis.appliedAt ?? null,
    followUpAt: analysis.followUpAt ?? null,
    interviewAt: analysis.interviewAt ?? null,
    deadlineAt: analysis.deadlineAt ?? null,
    createdAt: createdAt.toISOString(),
  });
  await writeLocal(userId, workspace);
  return id;
}

export async function updateAnalysisTracking(
  userId: string,
  id: string,
  input: {
    status: ApplicationStatus;
    notes: string;
    appliedAt: string | null;
    followUpAt: string | null;
    interviewAt: string | null;
    deadlineAt: string | null;
  },
) {
  if (!isRecordId(id)) {
    throw new Error("That analysis is no longer available.");
  }
  const appliedAt =
    input.status !== "saved" && !input.appliedAt ? new Date().toISOString() : input.appliedAt;
  const followUpAt =
    input.followUpAt ||
    ((input.status === "applied" || input.status === "interview") && appliedAt
      ? defaultFollowUpAt(appliedAt)
      : input.followUpAt);

  if (isDatabaseConfigured()) {
    await withUserDb(userId, (db) =>
      db
        .update(analysesTable)
        .set({
          status: input.status,
          notes: input.notes,
          appliedAt: appliedAt ? new Date(appliedAt) : null,
          followUpAt: followUpAt ? new Date(followUpAt) : null,
          interviewAt: input.interviewAt ? new Date(input.interviewAt) : null,
          deadlineAt: input.deadlineAt ? new Date(input.deadlineAt) : null,
        })
        .where(and(eq(analysesTable.userId, userId), eq(analysesTable.id, id))),
    );
    return;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  workspace.analyses = workspace.analyses.map((item) =>
    item.id === id
      ? {
          ...item,
          status: input.status,
          notes: input.notes,
          appliedAt,
          followUpAt,
          interviewAt: input.interviewAt,
          deadlineAt: input.deadlineAt,
        }
      : item,
  );
  await writeLocal(userId, workspace);
}

export async function updateAnalysisStatus(
  userId: string,
  id: string,
  status: ApplicationStatus,
) {
  const current = await getAnalysis(userId, id);
  if (!current) throw new Error("That analysis is no longer available.");
  await updateAnalysisTracking(userId, id, {
    status,
    notes: current.notes,
    appliedAt: current.appliedAt,
    followUpAt: current.followUpAt,
    interviewAt: current.interviewAt,
    deadlineAt: current.deadlineAt,
  });
}

export async function updateAnalysisCoverLetter(
  userId: string,
  id: string,
  coverLetter: string,
) {
  const current = await getAnalysis(userId, id);
  if (!current) throw new Error("That analysis is no longer available.");
  const result = { ...current.result, coverLetter };

  if (isDatabaseConfigured()) {
    await withUserDb(userId, (db) =>
      db
        .update(analysesTable)
        .set({ result })
        .where(and(eq(analysesTable.userId, userId), eq(analysesTable.id, id))),
    );
    return;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  workspace.analyses = workspace.analyses.map((item) =>
    item.id === id ? { ...item, result } : item,
  );
  await writeLocal(userId, workspace);
}

export async function deleteAnalysis(userId: string, id: string) {
  if (!isRecordId(id)) {
    throw new Error("That analysis is no longer available.");
  }

  if (isDatabaseConfigured()) {
    const deleted = await withUserDb(userId, (db) =>
      db
        .delete(analysesTable)
        .where(and(eq(analysesTable.userId, userId), eq(analysesTable.id, id)))
        .returning({ id: analysesTable.id }),
    );
    if (!deleted.length) throw new Error("That analysis is no longer available.");
    return;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const next = workspace.analyses.filter((item) => item.id !== id);
  if (next.length === workspace.analyses.length) {
    throw new Error("That analysis is no longer available.");
  }
  workspace.analyses = next;
  await writeLocal(userId, workspace);
}

export async function clearAnalysisSources(userId: string, id: string) {
  if (!isRecordId(id)) {
    throw new Error("That analysis is no longer available.");
  }

  if (isDatabaseConfigured()) {
    const cleared = await withUserDb(userId, (db) =>
      db
        .update(analysesTable)
        .set({ jobText: "", cvText: "" })
        .where(and(eq(analysesTable.userId, userId), eq(analysesTable.id, id)))
        .returning({ id: analysesTable.id }),
    );
    if (!cleared.length) throw new Error("That analysis is no longer available.");
    return;
  }

  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  const current = workspace.analyses.find((item) => item.id === id);
  if (!current) throw new Error("That analysis is no longer available.");
  current.jobText = "";
  current.cvText = "";
  await writeLocal(userId, workspace);
}

export async function saveJobSearchProfile(userId: string, patch: Partial<JobSearchProfile>) {
  const current = (await getProfile(userId)).onboarding;
  const next = parseJobSearchProfile({ ...current, ...patch });
  if (isDatabaseConfigured()) {
    await withUserDb(userId, (db) =>
      db
        .update(profiles)
        .set({ onboarding: next, updatedAt: new Date() })
        .where(eq(profiles.id, userId)),
    );
    return next;
  }
  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  workspace.onboarding = next;
  await writeLocal(userId, workspace);
  return next;
}

export async function completeOnboarding(userId: string, skipped = false) {
  return saveJobSearchProfile(userId, {
    completedAt: new Date().toISOString(),
    skipped,
  });
}

export async function updateDisplayName(userId: string, displayName: string) {
  const name = displayName.normalize("NFKC").trim().replace(/\s+/g, " ").slice(0, 80) || "You";
  if (isDatabaseConfigured()) {
    await withUserDb(userId, (db) =>
      db
        .update(profiles)
        .set({ displayName: name, updatedAt: new Date() })
        .where(eq(profiles.id, userId)),
    );
    return;
  }
  const workspace = (await readLocal(userId)) ?? emptyWorkspace(name);
  workspace.displayName = name;
  await writeLocal(userId, workspace);
}

export async function deleteWorkspace(userId: string) {
  if (isDatabaseConfigured()) {
    await deleteUserResumeFiles(userId);
    await withUserDb(userId, (db) => db.delete(profiles).where(eq(profiles.id, userId)));
    return;
  }
  const { unlink } = await import("node:fs/promises");
  try {
    await unlink(filePath(userId));
  } catch {
    /* already gone */
  }
}

export async function countAnalyses(userId: string) {
  if (isDatabaseConfigured()) {
    const [row] = await withUserDb(userId, (db) =>
      db
        .select({ count: sql<number>`count(*)` })
        .from(analysesTable)
        .where(eq(analysesTable.userId, userId)),
    );
    return Number(row?.count ?? 0);
  }
  const workspace = (await readLocal(userId)) ?? emptyWorkspace("You");
  return workspace.analyses.length;
}
