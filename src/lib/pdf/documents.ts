import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, type PDFFont, rgb } from "pdf-lib";
import {
  resultImprovements,
  resultKeepAsIs,
  type MatchResult,
} from "@/lib/match/score";

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 48;
const LINE_HEIGHT = 14;

let fontsPromise: Promise<{ regular: Uint8Array; bold: Uint8Array }> | null = null;

function loadFonts() {
  fontsPromise ??= Promise.all([
    readFile(path.join(process.cwd(), "public/fonts/NotoSans-Regular.ttf")),
    readFile(path.join(process.cwd(), "public/fonts/NotoSans-Bold.ttf")),
  ]).then(([regular, bold]) => ({
    regular: new Uint8Array(regular),
    bold: new Uint8Array(bold),
  }));
  return fontsPromise;
}

function wrapLine(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > maxWidth) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

async function writeDocument(title: string, blocks: string[]) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const files = await loadFonts();
  const font = await pdf.embedFont(files.regular);
  const bold = await pdf.embedFont(files.bold);
  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;
  const maxWidth = PAGE_WIDTH - MARGIN * 2;

  const ensure = (needed = LINE_HEIGHT) => {
    if (y - needed < MARGIN) {
      page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN;
    }
  };

  const write = (text: string, size: number, useBold = false) => {
    const face = useBold ? bold : font;
    for (const line of wrapLine(text, face, size, maxWidth)) {
      ensure();
      page.drawText(line, {
        x: MARGIN,
        y,
        size,
        font: face,
        color: rgb(0.07, 0.09, 0.14),
      });
      y -= size + 4;
    }
  };

  write(title, 18, true);
  y -= 8;
  for (const block of blocks) {
    if (!block.trim()) {
      y -= 8;
      continue;
    }
    const heading = block.startsWith("# ");
    write(heading ? block.slice(2) : block, heading ? 12 : 10, heading);
    y -= heading ? 4 : 2;
  }

  return pdf.save();
}

export async function resumePdfBytes(input: {
  label: string;
  filename: string;
  text: string;
}) {
  return writeDocument(input.label || "Resume", [
    input.filename,
    "",
    ...input.text.split(/\n/),
  ]);
}

export async function analysisPdfBytes(input: {
  jobTitle: string;
  company: string;
  jobUrl?: string;
  score: number;
  verdict: string;
  status: string;
  notes: string;
  result: MatchResult;
}) {
  const blocks = [
    `${input.company || "Opening"} · ${input.jobTitle || input.result.roleTitle}`,
    `Score ${input.score} · ${input.verdict} · ${input.status}`,
    input.jobUrl ? `Original posting: ${input.jobUrl}` : "",
    "",
    "# Summary",
    input.result.headline,
    input.result.summary,
    "",
    "# What fits",
    ...input.result.strengths,
    "",
    "# What to improve",
    ...resultImprovements(input.result),
    "",
    "# What not to change",
    ...resultKeepAsIs(input.result),
    "",
    "# What is missing",
    ...(input.result.gaps.length
      ? input.result.gaps.map((gap) => `${gap.skill}. ${gap.why} ${gap.howToClose}`)
      : ["No material gap stood out."]),
    "",
    "# Resume fixes",
    ...input.result.cvFixes,
    "",
    "# Cover letter",
    ...input.result.coverLetter.split(/\n/),
  ];
  if (input.notes.trim()) {
    blocks.push("", "# Notes", input.notes);
  }
  return writeDocument("jobfitAI analysis", blocks);
}

export function analysisTextExport(input: {
  jobTitle: string;
  company: string;
  jobUrl?: string;
  score: number;
  verdict: string;
  status: string;
  notes: string;
  result: MatchResult;
}) {
  return [
    `jobfitAI analysis`,
    `${input.company || "Opening"} · ${input.jobTitle || input.result.roleTitle}`,
    `Score ${input.score} · ${input.verdict} · ${input.status}`,
    input.jobUrl ? `Original posting: ${input.jobUrl}` : "",
    "",
    input.result.headline,
    input.result.summary,
    "",
    "What fits",
    ...input.result.strengths.map((item) => `- ${item}`),
    "",
    "What to improve",
    ...resultImprovements(input.result).map((item) => `- ${item}`),
    "",
    "What not to change",
    ...resultKeepAsIs(input.result).map((item) => `- ${item}`),
    "",
    "What is missing",
    ...(input.result.gaps.length
      ? input.result.gaps.map((gap) => `- ${gap.skill}. ${gap.why} ${gap.howToClose}`)
      : ["- No material gap stood out."]),
    "",
    "Resume fixes",
    ...input.result.cvFixes.map((item) => `- ${item}`),
    "",
    "Cover letter",
    input.result.coverLetter,
    input.notes.trim() ? `\nNotes\n${input.notes}` : "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}
