export const careerStages = [
  "student",
  "junior",
  "mid",
  "senior",
  "lead",
  "career-change",
  "returning",
] as const;

export const situations = [
  "employed",
  "unemployed",
  "student",
  "freelance",
  "other",
] as const;

export const seniorities = ["intern", "junior", "mid", "senior", "lead", "any"] as const;

export const workModes = ["remote", "hybrid", "onsite"] as const;

export const languageOptions = ["sk", "cs", "en", "de", "hu", "pl"] as const;

export const industryOptions = [
  "software",
  "data",
  "design",
  "product",
  "marketing",
  "sales",
  "finance",
  "operations",
  "healthcare",
  "education",
  "other",
] as const;

export const roleSuggestions = [
  "Frontend engineer",
  "Backend engineer",
  "Full-stack engineer",
  "Mobile engineer",
  "Data analyst",
  "Product manager",
  "UX designer",
  "QA engineer",
  "DevOps engineer",
  "Customer support",
] as const;

export type CareerStage = (typeof careerStages)[number];
export type Situation = (typeof situations)[number];
export type Seniority = (typeof seniorities)[number];
export type WorkMode = (typeof workModes)[number];

export type JobSearchProfile = {
  careerStage: CareerStage | "";
  situation: Situation | "";
  location: string;
  languages: string[];
  targetRoles: string[];
  seniority: Seniority | "";
  workModes: WorkMode[];
  preferredLocations: string[];
  industries: string[];
  salaryNote: string;
  priorities: string;
  dealbreakers: string;
  completedAt: string | null;
  skipped: boolean;
};

export const emptyJobSearchProfile = (): JobSearchProfile => ({
  careerStage: "",
  situation: "",
  location: "",
  languages: [],
  targetRoles: [],
  seniority: "",
  workModes: [],
  preferredLocations: [],
  industries: [],
  salaryNote: "",
  priorities: "",
  dealbreakers: "",
  completedAt: null,
  skipped: false,
});

function asString(value: unknown, max: number) {
  return typeof value === "string" ? value.normalize("NFKC").trim().replace(/\s+/g, " ").slice(0, max) : "";
}

function asStringList(value: unknown, maxItems: number, maxLen: number) {
  const source = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const seen = new Set<string>();
  const items: string[] = [];
  for (const entry of source) {
    const text = asString(entry, maxLen);
    const key = text.toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    items.push(text);
    if (items.length >= maxItems) break;
  }
  return items;
}

function asEnum<T extends string>(value: unknown, allowed: readonly T[]): T | "" {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : "";
}

export function parseJobSearchProfile(value: unknown): JobSearchProfile {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    careerStage: asEnum(raw.careerStage, careerStages),
    situation: asEnum(raw.situation, situations),
    location: asString(raw.location, 80),
    languages: asStringList(raw.languages, 8, 24),
    targetRoles: asStringList(raw.targetRoles, 8, 80),
    seniority: asEnum(raw.seniority, seniorities),
    workModes: asStringList(raw.workModes, 3, 16).filter((item): item is WorkMode =>
      (workModes as readonly string[]).includes(item),
    ),
    preferredLocations: asStringList(raw.preferredLocations, 8, 80),
    industries: asStringList(raw.industries, 8, 40),
    salaryNote: asString(raw.salaryNote, 80),
    priorities: asString(raw.priorities, 400),
    dealbreakers: asString(raw.dealbreakers, 400),
    completedAt: typeof raw.completedAt === "string" && raw.completedAt ? raw.completedAt : null,
    skipped: raw.skipped === true,
  };
}

export function isPersonStepComplete(profile: JobSearchProfile) {
  return Boolean(profile.careerStage && profile.situation);
}

export function isJobsStepComplete(profile: JobSearchProfile) {
  return profile.targetRoles.length > 0 && profile.workModes.length > 0 && Boolean(profile.seniority);
}

export function isOnboardingComplete(profile: JobSearchProfile) {
  return Boolean(profile.completedAt) || profile.skipped;
}

export function nextOnboardingStep(
  profile: JobSearchProfile,
  hasResume: boolean,
): "person" | "jobs" | "resume" | "opening" {
  if (!isPersonStepComplete(profile)) return "person";
  if (!isJobsStepComplete(profile)) return "jobs";
  if (!hasResume) return "resume";
  return "opening";
}

export function jobSearchBrief(profile: JobSearchProfile | unknown) {
  const parsed = parseJobSearchProfile(profile);
  const parts = [
    parsed.careerStage ? `Career stage: ${parsed.careerStage}` : "",
    parsed.situation ? `Current situation: ${parsed.situation}` : "",
    parsed.location ? `Based in: ${parsed.location}` : "",
    parsed.languages.length ? `Languages: ${parsed.languages.join(", ")}` : "",
    parsed.targetRoles.length ? `Target roles: ${parsed.targetRoles.join(", ")}` : "",
    parsed.seniority ? `Target seniority: ${parsed.seniority}` : "",
    parsed.workModes.length ? `Work mode: ${parsed.workModes.join(", ")}` : "",
    parsed.preferredLocations.length ? `Preferred locations: ${parsed.preferredLocations.join(", ")}` : "",
    parsed.industries.length ? `Industries: ${parsed.industries.join(", ")}` : "",
    parsed.salaryNote ? `Salary note: ${parsed.salaryNote}` : "",
    parsed.priorities ? `What matters: ${parsed.priorities}` : "",
    parsed.dealbreakers ? `Dealbreakers: ${parsed.dealbreakers}` : "",
  ].filter(Boolean);
  return parts.join("\n");
}

export function jobSearchSummary(profile: JobSearchProfile | unknown) {
  const parsed = parseJobSearchProfile(profile);
  return [
    parsed.targetRoles.slice(0, 2).join(", "),
    parsed.workModes.join(" / "),
    parsed.preferredLocations[0] || parsed.location,
  ]
    .filter(Boolean)
    .join(" · ");
}
