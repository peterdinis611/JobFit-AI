export const coverTones = ["direct", "warm", "formal"] as const;
export const coverLengths = ["short", "standard", "long"] as const;
export const coverLanguages = ["auto", "en", "sk", "cs"] as const;

export type CoverTone = (typeof coverTones)[number];
export type CoverLength = (typeof coverLengths)[number];
export type CoverLanguage = (typeof coverLanguages)[number];
export type ResolvedCoverLanguage = Exclude<CoverLanguage, "auto">;

export type CoverLetterOptions = {
  tone?: CoverTone;
  length?: CoverLength;
  language?: CoverLanguage;
};

const SK_MARKERS = [
  "pracovn",
  "požiadav",
  "poziadav",
  "ponúkame",
  "ponukame",
  "spoločnosť",
  "spolocnost",
  "slovenčin",
  "slovencin",
  "nástup",
  "nastup",
  "úväzok",
  "uvazok",
  "mzda",
  "plat",
  "hľadáme",
  "hladame",
];

const CS_MARKERS = [
  "pracovní",
  "pracovni",
  "požadav",
  "pozadav",
  "nabízíme",
  "nabizime",
  "společnost",
  "spolecnost",
  "češtin",
  "cestin",
  "nástup",
  "nastup",
  "úvazek",
  "uvazek",
  "mzda",
  "plat",
  "hledáme",
  "hledame",
  "pozice",
];

export function detectOfferLanguage(jobText: string): ResolvedCoverLanguage {
  const sample = jobText.toLowerCase();
  const sk = countMarkers(sample, SK_MARKERS) + countChars(sample, "ôäľĺŕ");
  const cs = countMarkers(sample, CS_MARKERS) + countChars(sample, "řůě");
  if (sk >= 2 && sk > cs) return "sk";
  if (cs >= 2 && cs >= sk) return "cs";
  return "en";
}

export function resolveCoverLanguage(
  language: CoverLanguage | undefined,
  jobText: string,
): ResolvedCoverLanguage {
  if (language === "en" || language === "sk" || language === "cs") return language;
  return detectOfferLanguage(jobText);
}

export function coverLengthRange(length: CoverLength | undefined) {
  if (length === "short") return { min: 70, max: 110 };
  if (length === "long") return { min: 180, max: 260 };
  return { min: 120, max: 180 };
}

export function coverToneLabel(tone: CoverTone) {
  if (tone === "warm") return "Warm";
  if (tone === "formal") return "Formal";
  return "Direct";
}

export function coverLengthLabel(length: CoverLength) {
  if (length === "short") return "Short";
  if (length === "long") return "Long";
  return "Standard";
}

export function coverLanguageLabel(language: CoverLanguage) {
  if (language === "sk") return "Slovak";
  if (language === "cs") return "Czech";
  if (language === "en") return "English";
  return "Match the opening";
}

export function coverLetterPrompt(options: CoverLetterOptions, jobText: string) {
  const language = resolveCoverLanguage(options.language, jobText);
  const range = coverLengthRange(options.length);
  const tone = options.tone ?? "direct";
  const languageName = language === "sk" ? "Slovak" : language === "cs" ? "Czech" : "English";
  const toneHint =
    tone === "warm"
      ? "friendly and specific, still professional"
      : tone === "formal"
        ? "formal and reserved, without slang"
        : "direct and concrete, without filler";

  return [
    `coverLetter must be written in ${languageName}, first person, ${range.min} to ${range.max} words, ${toneHint}, specific, and free of cliches.`,
    "Do not invent experience, companies, years, or skills that are not on the resume.",
  ].join(" ");
}

export function localCoverLetter(input: {
  roleTitle: string;
  company: string;
  present: string[];
  missing: string[];
  options?: CoverLetterOptions;
  jobText?: string;
}) {
  const language = resolveCoverLanguage(input.options?.language, input.jobText ?? "");
  const tone = input.options?.tone ?? "direct";
  const length = input.options?.length ?? "standard";
  const present = input.present.slice(0, 6).join(", ");
  const missing = input.missing.slice(0, 3).join(", ");

  if (language === "sk") {
    return joinLetter(
      [
        greeting(tone, language, input.company),
        input.roleTitle
          ? `hlásim sa na pozíciu ${input.roleTitle}${input.company ? ` v ${input.company}` : ""}.`
          : "hlásim sa na túto ponuku.",
        present
          ? `Životopis sa s ponukou prekrýva v: ${present}.`
          : "V životopise mám skúsenosti, ktoré viem k tejto role doložiť konkrétnymi príkladmi.",
        missing
          ? `V ponuke vidím aj ${missing}. Ak sú nevyhnutné, viem vysvetliť, ako som ich používal, alebo ako medzeru doplním.`
          : "Požiadavky z tejto ponuky sú v životopise už viditeľné.",
        length === "short" ? "" : "Ďakujem za čas. Rád doplním ďalšie detaily.",
      ],
      length,
    );
  }

  if (language === "cs") {
    return joinLetter(
      [
        greeting(tone, language, input.company),
        input.roleTitle
          ? `hlásím se na pozici ${input.roleTitle}${input.company ? ` ve ${input.company}` : ""}.`
          : "hlásím se na tuto nabídku.",
        present
          ? `Životopis se s nabídkou překrývá v: ${present}.`
          : "V životopise mám zkušenosti, které k této roli umím doložit konkrétními příklady.",
        missing
          ? `V nabídce vidím i ${missing}. Pokud jsou nezbytné, umím vysvětlit, jak jsem je používal, nebo jak mezeru doplním.`
          : "Požadavky z této nabídky jsou v životopise už viditelné.",
        length === "short" ? "" : "Děkuji za čas. Rád doplním další detaily.",
      ],
      length,
    );
  }

  return joinLetter(
    [
      greeting(tone, language, input.company),
      `I am applying${input.company ? ` to ${input.company}` : ""}${input.roleTitle ? ` for the ${input.roleTitle} role` : ""}.`,
      present
        ? `My resume overlaps with this job in: ${present}.`
        : "My resume has experience I can connect to this role with concrete examples.",
      missing
        ? `I also see ${missing} in the job. If those are essential, I can explain how I have used them or how I would close the gap.`
        : "The requirements in this job are already visible on my resume.",
      length === "short" ? "" : "Thank you for your time. I am happy to share more detail.",
    ],
    length,
  );
}

function greeting(tone: CoverTone, language: ResolvedCoverLanguage, company: string) {
  if (language === "sk") {
    if (tone === "formal") return company ? `Vážený tím ${company},` : "Vážený náborový tím,";
    if (tone === "warm") return company ? `Dobrý deň, tím ${company},` : "Dobrý deň,";
    return "Dobrý deň,";
  }
  if (language === "cs") {
    if (tone === "formal") return company ? `Vážený týme ${company},` : "Vážený náborový týme,";
    if (tone === "warm") return company ? `Dobrý den, týme ${company},` : "Dobrý den,";
    return "Dobrý den,";
  }
  if (tone === "formal") return company ? `Dear ${company} hiring team,` : "Dear hiring team,";
  if (tone === "warm") return company ? `Hello ${company} team,` : "Hello,";
  return "Hello,";
}

function joinLetter(parts: string[], length: CoverLength) {
  const text = parts.filter(Boolean).join("\n\n");
  if (length !== "long") return text;
  return `${text}\n\nI can walk through the work behind these points and show how it maps to this opening.`;
}

function countMarkers(sample: string, markers: string[]) {
  return markers.reduce((sum, marker) => sum + (sample.includes(marker) ? 1 : 0), 0);
}

function countChars(sample: string, chars: string) {
  return [...sample].reduce((sum, char) => sum + (chars.includes(char) ? 1 : 0), 0);
}
