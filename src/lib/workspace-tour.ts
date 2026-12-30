export const WORKSPACE_TOUR_KEY = "jobfit:workspace-tour";
export const ONBOARDING_TOUR_KEY = "jobfit:onboarding-tour";
export const WORKSPACE_TOUR_EVENT = "jobfit:tour";
export const ONBOARDING_TOUR_EVENT = "jobfit:onboarding-tour";
export const WORKSPACE_TOUR_PENDING_KEY = "jobfit:tour-pending";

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

export const dashboardTourSteps: TourStepDef[] = [
  {
    id: "welcome",
    title: "This is the workspace",
    description: "Save a resume, import or paste a job opening, and read whether the resume fits before you apply.",
  },
  {
    id: "nav",
    element: "[data-tour='nav']",
    title: "Move around the workspace",
    description: "Dashboard checks an opening. Resume keeps the file. Analyses hold every saved result.",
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
    description: "Resume, analysis count, average score, and how many openings fit.",
    side: "bottom",
  },
  {
    id: "job",
    element: "[data-tour='job']",
    title: "Bring the opening here",
    description: "Import a job link from LinkedIn, Profesia.sk, Jobs.cz, or StartupJobs.cz, or paste the title, company, and job text. The comparison starts from the saved resume.",
    side: "right",
  },
  {
    id: "resume",
    element: "[data-tour='resume']",
    title: "Keep the resume close",
    description: "The saved PDF sits here. Replace it when the file changes.",
    side: "left",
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
    description: "Press ? for the shortcut list. G then D, R, A, or S jumps between pages.",
    side: "bottom",
  },
];

export const onboardingTourSteps: TourStepDef[] = [
  {
    id: "onboarding-welcome",
    title: "Two steps, then the dashboard",
    description: "Save the resume first. Then import or paste the first opening and read the fit.",
  },
  {
    id: "onboarding-steps",
    element: "[data-tour='onboarding-steps']",
    title: "Follow the order",
    description: "The resume unlocks the comparison. Skip for now if you want the empty dashboard.",
    side: "right",
  },
  {
    id: "onboarding-panel",
    element: "[data-tour='onboarding-panel']",
    title: "Drop the file or paste the opening",
    description: "A PDF can land on this sheet or anywhere on the page.",
    side: "left",
  },
];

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
