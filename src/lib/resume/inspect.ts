import { SKILLS } from "@/lib/match/local";

const EMAIL = /[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,253}\.[A-Z]{2,24}/i;
const PHONE = /(?:\+?\d[\d\s().-]{7,20}\d)/;
const EXPERIENCE =
  /\b(experience|worked|engineer|developer|intern|led|built|shipped|managed|mentor(?:ed)?)\b/i;
const EDUCATION = /\b(university|college|bachelor|master|degree|bsc|msc|phd|school)\b/i;
const RESULT = /\b(\d+%|\d+\+|increased|reduced|shipped|launched|saved)\b/i;

export type ResumeCheck = {
  id: string;
  label: string;
  ok: boolean;
};

export type ResumeInsight = {
  words: number;
  characters: number;
  skills: string[];
  checks: ResumeCheck[];
  notes: string[];
  readyCount: number;
};

function uniqueSkills(text: string) {
  const normalized = text.toLowerCase();
  const found = SKILLS.filter((skill) => {
    if (skill === "nextjs") return normalized.includes("nextjs") || normalized.includes("next.js");
    if (skill === "accessibility") {
      return normalized.includes("accessibility") || normalized.includes("accessible");
    }
    return normalized.includes(skill);
  }).map((skill) => (skill === "nextjs" ? "next.js" : skill));
  return [...new Set(found)];
}

export function inspectResume(text: string): ResumeInsight {
  const trimmed = text.trim().slice(0, 40_000);
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const skills = uniqueSkills(trimmed);
  const checks: ResumeCheck[] = [
    { id: "length", label: "Enough text to compare", ok: trimmed.length >= 80 },
    { id: "contact", label: "Email or phone", ok: EMAIL.test(trimmed) || PHONE.test(trimmed) },
    { id: "experience", label: "Work history", ok: EXPERIENCE.test(trimmed) },
    { id: "education", label: "Education", ok: EDUCATION.test(trimmed) },
    { id: "skills", label: "Named skills", ok: skills.length > 0 },
    { id: "results", label: "A measurable result", ok: RESULT.test(trimmed) },
  ];
  const notes: string[] = [];

  if (trimmed.length > 0 && trimmed.length < 400) {
    notes.push("This resume is short. Roles, dates, and tools make the comparison sharper.");
  }
  if (trimmed.length >= 80 && !checks[1].ok) {
    notes.push("Add an email or phone so the file reads as a complete resume.");
  }
  if (trimmed.length >= 80 && !checks[3].ok) {
    notes.push("Education is not visible yet. A school or degree line helps some openings.");
  }
  if (trimmed.length >= 80 && !checks[5].ok) {
    notes.push("Add one result with a number, so the resume proves the work.");
  }

  return {
    words,
    characters: trimmed.length,
    skills,
    checks,
    notes,
    readyCount: checks.filter((check) => check.ok).length,
  };
}
