import type { ApplicationStatus } from "@/lib/application-status";

export type PipelineItem = {
  id: string;
  jobTitle: string;
  company: string;
  jobUrl: string;
  score: number;
  status: ApplicationStatus;
  createdAt: string;
  appliedAt: string | null;
  followUpAt: string | null;
  interviewAt: string | null;
  deadlineAt: string | null;
};

export type WeekReason = "send" | "follow-up" | "interview" | "deadline" | "overdue";

export type WeekItem = PipelineItem & {
  reason: WeekReason;
  dueAt: string;
  label: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfUtcDay(now = new Date()) {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

export function addUtcDays(iso: string, days: number) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString();
}

export function stampDate(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return `${trimmed}T12:00:00.000Z`;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function defaultFollowUpAt(appliedAt: string | null, now = new Date()) {
  return addUtcDays(appliedAt || now.toISOString(), 7);
}

export function weekQueue(items: PipelineItem[], now = new Date()): WeekItem[] {
  const today = startOfUtcDay(now);
  const weekEnd = today + 7 * DAY_MS;
  const queued: WeekItem[] = [];

  for (const item of items) {
    if (item.status === "rejected") continue;

    if (item.status === "saved") {
      queued.push({
        ...item,
        reason: "send",
        dueAt: item.deadlineAt || item.createdAt,
        label: item.deadlineAt ? "Send before the deadline" : "Still to send",
      });
      continue;
    }

    const followUp = item.followUpAt || (item.status === "applied" ? defaultFollowUpAt(item.appliedAt, now) : null);
    if (followUp && dueSoon(followUp, today, weekEnd)) {
      queued.push({
        ...item,
        reason: overdue(followUp, today) ? "overdue" : "follow-up",
        dueAt: followUp,
        label: overdue(followUp, today) ? "Follow-up is overdue" : "Follow up this week",
      });
    }

    if (item.interviewAt && dueSoon(item.interviewAt, today, weekEnd)) {
      queued.push({
        ...item,
        reason: overdue(item.interviewAt, today) ? "overdue" : "interview",
        dueAt: item.interviewAt,
        label: overdue(item.interviewAt, today) ? "Interview date has passed" : "Interview this week",
      });
    }

    if (item.deadlineAt && dueSoon(item.deadlineAt, today, weekEnd)) {
      queued.push({
        ...item,
        reason: overdue(item.deadlineAt, today) ? "overdue" : "deadline",
        dueAt: item.deadlineAt,
        label: overdue(item.deadlineAt, today) ? "Deadline has passed" : "Deadline this week",
      });
    }
  }

  return queued.sort((left, right) => left.dueAt.localeCompare(right.dueAt));
}

function dueSoon(iso: string, today: number, weekEnd: number) {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return false;
  return time < weekEnd;
}

function overdue(iso: string, today: number) {
  const time = Date.parse(iso);
  return !Number.isNaN(time) && time < today;
}
