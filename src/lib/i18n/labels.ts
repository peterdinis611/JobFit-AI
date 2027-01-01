import type { ApplicationStatus } from "@/lib/application-status";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { CoverLanguage, CoverLength, CoverTone } from "@/lib/cover-letter";
import type { Verdict } from "@/lib/match/score";
import type { WeekItem } from "@/lib/week-queue";

export function verdictCopy(dict: Dictionary, verdict: Verdict) {
  return dict.verdicts[verdict];
}

export function statusCopy(dict: Dictionary, status: ApplicationStatus) {
  return dict.statuses[status];
}

export function coverToneCopy(dict: Dictionary, tone: CoverTone) {
  return dict.cover.tones[tone];
}

export function coverLengthCopy(dict: Dictionary, length: CoverLength) {
  return dict.cover.lengths[length];
}

export function coverLanguageCopy(dict: Dictionary, language: CoverLanguage) {
  return dict.cover.languages[language];
}

export function weekLabel(dict: Dictionary, item: WeekItem) {
  if (item.reason === "send") {
    return item.deadlineAt ? dict.pipeline.sendBeforeDeadline : dict.pipeline.stillToSend;
  }
  if (item.reason === "overdue" && item.followUpAt) return dict.pipeline.followUpOverdue;
  if (item.reason === "follow-up") return dict.pipeline.followUpThisWeek;
  if (item.reason === "overdue" && item.interviewAt && item.dueAt === item.interviewAt) {
    return dict.pipeline.interviewPassed;
  }
  if (item.reason === "interview") return dict.pipeline.interviewThisWeek;
  if (item.reason === "overdue") return dict.pipeline.deadlinePassed;
  if (item.reason === "deadline") return dict.pipeline.deadlineThisWeek;
  return item.label;
}

export function localizedRoute(dict: Dictionary, href: string) {
  if (href === "/dashboard") {
    return {
      title: dict.nav.dashboardTitle,
      description: dict.nav.dashboardDescription,
      crumbs: [{ label: dict.nav.dashboard }],
    };
  }
  if (href === "/pipeline") {
    return {
      title: dict.nav.pipelineTitle,
      description: dict.nav.pipelineDescription,
      crumbs: [{ href: "/dashboard", label: dict.nav.dashboard }, { label: dict.nav.pipeline }],
    };
  }
  if (href === "/resume") {
    return {
      title: dict.nav.resumeTitle,
      description: dict.nav.resumeDescription,
      crumbs: [{ href: "/dashboard", label: dict.nav.dashboard }, { label: dict.nav.resume }],
    };
  }
  if (href === "/analyses") {
    return {
      title: dict.nav.analysesTitle,
      description: dict.nav.analysesDescription,
      crumbs: [{ href: "/dashboard", label: dict.nav.dashboard }, { label: dict.nav.analyses }],
    };
  }
  if (href === "/settings") {
    return {
      title: dict.nav.settingsTitle,
      description: dict.nav.settingsDescription,
      crumbs: [{ href: "/dashboard", label: dict.nav.dashboard }, { label: dict.nav.settings }],
    };
  }
  return null;
}

export function navTitle(dict: Dictionary, pathname: string) {
  if (pathname.startsWith("/pipeline")) return dict.nav.pipeline;
  if (pathname.startsWith("/resume")) return dict.nav.resume;
  if (pathname.startsWith("/analyses")) return dict.nav.analyses;
  if (pathname.startsWith("/settings")) return dict.nav.settings;
  return dict.nav.dashboard;
}

export function insightCheckCopy(dict: Dictionary, id: string) {
  if (id === "length") return dict.extra.checkLength;
  if (id === "contact") return dict.extra.checkContact;
  if (id === "experience") return dict.extra.checkExperience;
  if (id === "education") return dict.extra.checkEducation;
  if (id === "skills") return dict.extra.checkSkills;
  if (id === "results") return dict.extra.checkResults;
  return id;
}

export function insightNoteCopy(dict: Dictionary, note: string) {
  if (note === "This resume is short. Roles, dates, and tools make the comparison sharper.") {
    return dict.extra.noteShort;
  }
  if (note === "Add an email or phone so the file reads as a complete resume.") {
    return dict.extra.noteContact;
  }
  if (note === "Education is not visible yet. A school or degree line helps some openings.") {
    return dict.extra.noteEducation;
  }
  if (note === "Add one result with a number, so the resume proves the work.") {
    return dict.extra.noteResult;
  }
  return note;
}

export function applyTourCopy(
  steps: Array<{ id: string; title: string; description: string }>,
  tours: Dictionary["tours"],
) {
  return steps.map((step) => {
    const copy = tours[step.id as keyof typeof tours];
    if (!copy) return step;
    return { ...step, title: copy.title, description: copy.description };
  });
}
