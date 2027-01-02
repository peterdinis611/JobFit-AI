export const WORKSPACE_TOUR_KEY = "jobfit:workspace-tour";
export const ONBOARDING_TOUR_KEY = "jobfit:onboarding-tour";
export const LANDING_TOUR_KEY = "jobfit:landing-tour";
export const RESUME_TOUR_KEY = "jobfit:resume-tour";
export const ANALYSES_TOUR_KEY = "jobfit:analyses-tour";
export const ANALYSIS_TOUR_KEY = "jobfit:analysis-tour";
export const COMPARE_TOUR_KEY = "jobfit:compare-tour";
export const SETTINGS_TOUR_KEY = "jobfit:settings-tour";
export const WORKSPACE_TOUR_EVENT = "jobfit:tour";
export const ONBOARDING_TOUR_EVENT = "jobfit:onboarding-tour";
export const LANDING_TOUR_EVENT = "jobfit:landing-tour";
export const PAGE_TOUR_EVENT = "jobfit:page-tour";
export const FULL_TOUR_EVENT = "jobfit:full-tour";
export const WORKSPACE_TOUR_PENDING_KEY = "jobfit:tour-pending";
export const FULL_TOUR_CHAPTER_KEY = "jobfit:full-tour-chapter";

export type TourStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export type TourStepDef = {
  id: string;
  element?: string;
  title: string;
  description: string;
  side?: "top" | "right" | "bottom" | "left";
};

export type FullTourChapter = "dashboard" | "resume" | "analyses" | "settings";

export type TourSpec = {
  key: string;
  waitFor: string;
  steps: TourStepDef[];
};

export const landingTourSteps: TourStepDef[] = [
  {
    id: "landing-welcome",
    title: "jobfitAI checks a resume against one opening",
    description:
      "Save a PDF resume, import or paste a job opening, and read whether that resume fits before you apply. The score, gaps, resume edits, and cover letter stay in your workspace.",
  },
  {
    id: "landing-hero",
    element: "[data-tour='landing-hero']",
    title: "Start from the resume and the opening",
    description:
      "The page is only the public front door. Your own file and job text appear after you sign in. The sample lower down is not your resume.",
    side: "bottom",
  },
  {
    id: "landing-search",
    element: "[data-tour='landing-search']",
    title: "Upload, then bring the opening",
    description:
      "Resume takes a PDF or pasted text. Opening takes a LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, or Welcome to the Jungle link, or the pasted job text. Analyze fit opens sign-up or your workspace.",
    side: "bottom",
  },
  {
    id: "landing-how",
    element: "[data-tour='landing-how']",
    title: "Three steps, in this order",
    description:
      "Save the resume once. Import or paste the opening. Read the verdict, the missing skills, the resume edits, and a cover letter written for that role.",
    side: "top",
  },
  {
    id: "landing-sample",
    element: "[data-tour='landing-sample']",
    title: "A sample fit, side by side",
    description:
      "Overlap means the resume already covers the point. Missing means the opening asked for it and the resume did not. Unused means the resume mentioned it and the opening did not need it.",
    side: "top",
  },
  {
    id: "landing-account",
    element: "[data-tour='landing-account']",
    title: "The workspace stays private",
    description:
      "Sign in or create an account to save a resume and keep analyses. Each person sees only their own files, scores, and job text.",
    side: "bottom",
  },
];

export const dashboardTourSteps: TourStepDef[] = [
  {
    id: "welcome",
    title: "This is the workspace",
    description:
      "Save a resume, import or paste a job opening, and read whether that resume fits before you apply. Every saved comparison belongs to this signed-in account.",
  },
  {
    id: "nav",
    element: "[data-tour='nav']",
    title: "Five places to work",
    description:
      "Dashboard checks an opening. Pipeline shows what to send this week. Resume keeps the file and earlier versions. Analyses hold every saved result. Settings hold the name, email, password, and the delete control.",
    side: "right",
  },
  {
    id: "menu",
    element: "[data-tour='menu']",
    title: "Open the menu",
    description: "On a smaller screen the workspace pages live behind this button.",
    side: "bottom",
  },
  {
    id: "stats",
    element: "[data-tour='stats']",
    title: "Read the workspace at a glance",
    description:
      "Resume shows the file in use. Analyses counts saved openings. Average score and Fits tell you how the checked openings landed.",
    side: "bottom",
  },
  {
    id: "job",
    element: "[data-tour='job']",
    title: "Bring the opening here",
    description:
      "The comparison starts from the saved resume. Paste the title, company, and job text, or import a public posting. The opening needs at least 80 characters.",
    side: "right",
  },
  {
    id: "job-link",
    element: "[data-tour='job-link']",
    title: "Import from a job board",
    description:
      "Paste a link from LinkedIn, Profesia.sk, Kariera.sk, Praca.sk, Jobs.cz, StartupJobs.cz, Indeed, or Welcome to the Jungle and press Import. If the page asks you to sign in, copy the opening and paste the text instead.",
    side: "bottom",
  },
  {
    id: "check-fit",
    element: "[data-tour='check-fit']",
    title: "Check the fit",
    description:
      "The button stays off until a resume is saved. While it runs, the page shows the reading, comparing, and saving stages. The result opens with a score and a verdict.",
    side: "top",
  },
  {
    id: "resume",
    element: "[data-tour='resume']",
    title: "Keep the resume close",
    description:
      "Drop a PDF here, or paste the resume text, then save. After it is saved you can open, replace, or remove the file.",
    side: "left",
  },
  {
    id: "latest",
    element: "[data-tour='latest']",
    title: "The latest opening lands here",
    description:
      "After the first comparison this card shows the score, verdict, and headline. Open the result for gaps, resume edits, and the cover letter.",
    side: "top",
  },
  {
    id: "eve-coach",
    element: "[data-tour='eve-coach']",
    title: "Ask what to improve",
    description:
      "The coach reads your resume and the latest opening, then ranks the gaps, missing keywords, and exact resume edits. Ask in your own words if the prompts are not enough.",
    side: "top",
  },
  {
    id: "history",
    element: "[data-tour='history']",
    title: "Open the history",
    description: "Every comparison stays in Analyses, with search, filters, and the saved score.",
    side: "bottom",
  },
  {
    id: "shortcuts",
    element: "[data-tour='shortcuts']",
    title: "Keyboard shortcuts",
    description: "Press ? for the shortcut list. G then D, P, R, A, or S jumps between pages.",
    side: "bottom",
  },
  {
    id: "account",
    element: "[data-tour='account']",
    title: "This account, then sign out",
    description:
      "The name in the sidebar is this workspace. Sign out ends the session. Resume files and analyses stay with the account and are not shared with other people.",
    side: "right",
  },
  {
    id: "next-pages",
    title: "The rest of the workspace",
    description:
      "Pipeline lists this week's sends, follow-ups, interviews, and deadlines. Resume keeps versions and the original file. Analyses searches, compares, and deletes saved openings. Settings updates the account. Tour on those pages walks through each one. Tour on the dashboard can walk the whole workspace.",
  },
];

export const resumeTourSteps: TourStepDef[] = [
  {
    id: "resume-welcome",
    element: "[data-tour='page-header']",
    title: "Resume holds the file in use",
    description:
      "This page starts empty. Upload your own PDF. The comparison on the dashboard always starts from the resume marked as in use.",
    side: "bottom",
  },
  {
    id: "resume-stats",
    element: "[data-tour='resume-stats']",
    title: "Read the saved file",
    description:
      "Words, skills found, resume checks, and the latest fit score sit here after a PDF is saved.",
    side: "bottom",
  },
  {
    id: "resume-coach",
    element: "[data-tour='eve-coach']",
    title: "Ask what the resume still needs",
    description:
      "The coach inspects the saved file and, when an opening exists, names the resume edits that would raise that fit. It does not invent skills.",
    side: "top",
  },
  {
    id: "resume-pdf",
    element: "[data-tour='resume-pdf']",
    title: "Preview the uploaded PDF",
    description: "The original file stays available here. Use it to confirm the right resume is in use.",
    side: "top",
  },
  {
    id: "resume-library",
    element: "[data-tour='resume-library']",
    title: "Keep more than one version",
    description:
      "A frontend resume and a product resume can live together. Pick one before a comparison, rename it, or restore an earlier save.",
    side: "top",
  },
  {
    id: "resume-upload",
    element: "[data-tour='resume-upload']",
    title: "Upload or replace the PDF",
    description:
      "Drop a PDF onto the sheet or anywhere on this page. Other file types are rejected. Save stays off until the preview appears.",
    side: "top",
  },
  {
    id: "resume-new",
    element: "[data-tour='resume-new']",
    title: "Add another version",
    description: "This second sheet saves a new PDF without replacing the resume already in use.",
    side: "top",
  },
  {
    id: "resume-delete",
    element: "[data-tour='resume-delete']",
    title: "Remove the resume data",
    description:
      "Delete the saved resume if you want an empty page again. Then upload your own PDF. Analyses stay until you delete them separately.",
    side: "top",
  },
];

export const analysesTourSteps: TourStepDef[] = [
  {
    id: "analyses-welcome",
    element: "[data-tour='page-header']",
    title: "Analyses keep every saved opening",
    description:
      "Search, sort, and page through the history. Open a result for the full score, or compare two openings side by side.",
    side: "bottom",
  },
  {
    id: "analyses-actions",
    element: "[data-tour='analyses-actions']",
    title: "Compare or start a new check",
    description:
      "Compare two needs at least two saved openings. New comparison returns to the dashboard.",
    side: "bottom",
  },
  {
    id: "analyses-search",
    element: "[data-tour='analyses-search']",
    title: "Search the history",
    description: "Find a role, company, or headline. Press Command or Control and K to jump to search.",
    side: "bottom",
  },
  {
    id: "analyses-filters",
    element: "[data-tour='analyses-filters']",
    title: "Filter by verdict and status",
    description:
      "Fits, partial fits, and misses sit in the first row. Saved, applied, interviewing, offer, and rejected sit in the second.",
    side: "bottom",
  },
  {
    id: "analyses-main",
    element: "[data-tour='analyses-main']",
    title: "Open, compare, or delete a row",
    description:
      "Each row keeps the score and verdict. Select two openings to compare them. Delete removes that analysis from this account.",
    side: "top",
  },
];

export const analysisTourSteps: TourStepDef[] = [
  {
    id: "analysis-welcome",
    element: "[data-tour='analysis-score']",
    title: "This is one saved comparison",
    description:
      "The headline, summary, score, and verdict belong to this opening and this resume. The original posting stays linked when a job URL was saved.",
    side: "left",
  },
  {
    id: "analysis-tracking",
    element: "[data-tour='analysis-tracking']",
    title: "Track the application",
    description: "Save the status, the date you applied, and a private note for this opening.",
    side: "top",
  },
  {
    id: "analysis-overview",
    element: "[data-tour='analysis-overview']",
    title: "See what to change and what to keep",
    description:
      "Improve lists the highest-impact edits. Keep names the parts you should not weaken. Strengths and gaps sit underneath.",
    side: "top",
  },
  {
    id: "analysis-tabs",
    element: "[data-tour='analysis-tabs']",
    title: "Fixes, letter, and keywords",
    description:
      "Resume fixes can be copied or applied. Cover letter is written for this opening. Keywords show what the resume already covers and what is still missing.",
    side: "top",
  },
  {
    id: "analysis-coach",
    element: "[data-tour='eve-coach']",
    title: "Ask the coach what to change",
    description:
      "The coach uses this opening's gaps, missing keywords, and saved resume fixes. It ranks what must change and refuses to invent experience that is not on the resume.",
    side: "top",
  },
  {
    id: "analysis-actions",
    element: "[data-tour='analysis-actions']",
    title: "Copy, export, or compare",
    description:
      "Copy the letter or the fixes, export the text, open the PDF, or compare this opening with another saved result.",
    side: "top",
  },
  {
    id: "analysis-data",
    element: "[data-tour='analysis-data']",
    title: "This analysis stays in your workspace",
    description:
      "Remove the saved resume and job text from this result, or delete the whole analysis. Other accounts cannot open it.",
    side: "top",
  },
];

export const compareTourSteps: TourStepDef[] = [
  {
    id: "compare-welcome",
    element: "[data-tour='page-header']",
    title: "Compare two saved openings",
    description:
      "This page places two results next to each other so you can see which opening the resume fits better.",
    side: "bottom",
  },
  {
    id: "compare-picker",
    element: "[data-tour='compare-picker']",
    title: "Pick the left and right opening",
    description: "Swap them when you want the stronger score on the other side.",
    side: "bottom",
  },
  {
    id: "compare-main",
    element: "[data-tour='compare-main']",
    title: "Read the differences",
    description:
      "Scores, keywords, cover letters, advice, summaries, and the saved opening text sit in the tabs. Jump through each change with Previous and Next. If fewer than two openings exist, check another job first.",
    side: "top",
  },
];

export const settingsTourSteps: TourStepDef[] = [
  {
    id: "settings-welcome",
    element: "[data-tour='page-header']",
    title: "Settings belong to this account",
    description: "Change the name on the workspace, the login email, or the password. Nothing here is shared.",
    side: "bottom",
  },
  {
    id: "settings-account",
    element: "[data-tour='settings-account']",
    title: "Name and email",
    description: "The display name appears in the sidebar. The email is the address used to sign in.",
    side: "top",
  },
  {
    id: "settings-password",
    element: "[data-tour='settings-password']",
    title: "Change the password",
    description: "Set a new password for this account. The current session stays signed in after the save.",
    side: "top",
  },
  {
    id: "settings-delete",
    element: "[data-tour='settings-delete']",
    title: "Delete the workspace",
    description:
      "This removes saved resumes, analyses, and the signed-in session from the app. Use it only when you want the account data gone.",
    side: "top",
  },
];

export const onboardingTourSteps: TourStepDef[] = [
  {
    id: "onboarding-welcome",
    title: "Four steps, then the dashboard",
    description: "First who you are, then the work you want, then the resume, then the first opening.",
  },
  {
    id: "onboarding-steps",
    element: "[data-tour='onboarding-steps']",
    title: "Follow the order",
    description: "The brief comes first. The resume unlocks the comparison. Skip for now if you want the empty dashboard.",
    side: "right",
  },
  {
    id: "onboarding-panel",
    element: "[data-tour='onboarding-panel']",
    title: "Fill the sheet for this step",
    description:
      "Each step saves to the account. After the resume is saved, this panel imports or pastes the first opening.",
    side: "left",
  },
  {
    id: "onboarding-skip",
    element: "[data-tour='onboarding-skip']",
    title: "Skip only if you want an empty workspace",
    description: "The dashboard still asks for a PDF before Check the fit can run.",
    side: "top",
  },
];

export const fullTourChapters: Array<{
  id: FullTourChapter;
  path: string;
  nextPath?: string;
  nextChapter?: FullTourChapter;
  steps: TourStepDef[];
  key: string;
  waitFor: string;
}> = [
  {
    id: "dashboard",
    path: "/dashboard",
    nextPath: "/resume",
    nextChapter: "resume",
    steps: dashboardTourSteps,
    key: WORKSPACE_TOUR_KEY,
    waitFor: "[data-tour='job']",
  },
  {
    id: "resume",
    path: "/resume",
    nextPath: "/analyses",
    nextChapter: "analyses",
    steps: resumeTourSteps,
    key: RESUME_TOUR_KEY,
    waitFor: "[data-tour='resume-upload']",
  },
  {
    id: "analyses",
    path: "/analyses",
    nextPath: "/settings",
    nextChapter: "settings",
    steps: analysesTourSteps,
    key: ANALYSES_TOUR_KEY,
    waitFor: "[data-tour='analyses-main'], [data-tour='page-header']",
  },
  {
    id: "settings",
    path: "/settings",
    nextPath: "/dashboard",
    steps: settingsTourSteps,
    key: SETTINGS_TOUR_KEY,
    waitFor: "[data-tour='settings-account']",
  },
];

export function tourSpecForPath(pathname: string): TourSpec | null {
  if (pathname === "/dashboard") {
    return { key: WORKSPACE_TOUR_KEY, waitFor: "[data-tour='job']", steps: dashboardTourSteps };
  }
  if (pathname === "/resume") {
    return { key: RESUME_TOUR_KEY, waitFor: "[data-tour='resume-upload']", steps: resumeTourSteps };
  }
  if (pathname === "/analyses") {
    return {
      key: ANALYSES_TOUR_KEY,
      waitFor: "[data-tour='page-header']",
      steps: analysesTourSteps,
    };
  }
  if (pathname === "/analyses/compare") {
    return {
      key: COMPARE_TOUR_KEY,
      waitFor: "[data-tour='page-header']",
      steps: compareTourSteps,
    };
  }
  if (pathname.startsWith("/analyses/")) {
    return {
      key: ANALYSIS_TOUR_KEY,
      waitFor: "[data-tour='analysis-score']",
      steps: analysisTourSteps,
    };
  }
  if (pathname === "/settings") {
    return {
      key: SETTINGS_TOUR_KEY,
      waitFor: "[data-tour='settings-account']",
      steps: settingsTourSteps,
    };
  }
  return null;
}

export function fullTourChapterForPath(pathname: string) {
  return fullTourChapters.find((chapter) => chapter.path === pathname) ?? null;
}

export function browserTourStore(): TourStore | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function hasCompletedTour(key: string, store: TourStore | null = browserTourStore()) {
  return store?.getItem(key) === "done";
}

export function markTourComplete(key: string, store: TourStore | null = browserTourStore()) {
  store?.setItem(key, "done");
}

export function hasTourPending(
  storage: Pick<Storage, "getItem"> | null = typeof window === "undefined" ? null : window.sessionStorage,
) {
  return storage?.getItem(WORKSPACE_TOUR_PENDING_KEY) === "1";
}

export function consumeTourPending(
  storage: Pick<Storage, "getItem" | "removeItem"> | null = typeof window === "undefined"
    ? null
    : window.sessionStorage,
) {
  if (!storage) return false;
  const pending = storage.getItem(WORKSPACE_TOUR_PENDING_KEY) === "1";
  if (pending) storage.removeItem(WORKSPACE_TOUR_PENDING_KEY);
  return pending;
}

export function markTourPending(
  storage: Pick<Storage, "setItem"> | null = typeof window === "undefined" ? null : window.sessionStorage,
) {
  storage?.setItem(WORKSPACE_TOUR_PENDING_KEY, "1");
}

export function readFullTourChapter(
  storage: Pick<Storage, "getItem"> | null = typeof window === "undefined" ? null : window.sessionStorage,
): FullTourChapter | null {
  const value = storage?.getItem(FULL_TOUR_CHAPTER_KEY);
  if (value === "dashboard" || value === "resume" || value === "analyses" || value === "settings") {
    return value;
  }
  return null;
}

export function markFullTourChapter(
  chapter: FullTourChapter,
  storage: Pick<Storage, "setItem"> | null = typeof window === "undefined" ? null : window.sessionStorage,
) {
  storage?.setItem(FULL_TOUR_CHAPTER_KEY, chapter);
}

export function clearFullTourChapter(
  storage: Pick<Storage, "removeItem"> | null = typeof window === "undefined"
    ? null
    : window.sessionStorage,
) {
  storage?.removeItem(FULL_TOUR_CHAPTER_KEY);
}

export function isTourTargetVisible(selector: string, root: ParentNode = document) {
  const element = root.querySelector(selector);
  if (!(element instanceof HTMLElement)) return false;
  if (element.getClientRects().length === 0) return false;
  const style = window.getComputedStyle(element);
  return style.display !== "none" && style.visibility !== "hidden";
}

export function visibleTourSteps(
  steps: TourStepDef[],
  isVisible: (selector: string) => boolean = isTourTargetVisible,
) {
  return steps.filter((step) => !step.element || isVisible(step.element));
}
