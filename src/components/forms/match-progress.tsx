"use client";

import * as stylex from "@stylexjs/stylex";
import { Check } from "@/components/icons";
import { Spinner } from "@/components/ui/spinner";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  spinner: {
    width: "1rem",
    height: "1rem",
    color: color.primary,
  },
});

export const MATCH_STAGE_COPY = {
  resume: {
    title: "Reading the resume",
    detail: "The saved PDF is opened and the text is prepared.",
  },
  compare: {
    title: "Comparing the opening",
    detail: "Skills, seniority, and missing terms are scored against the job.",
  },
  save: {
    title: "Saving the result",
    detail: "The fit, gaps, and next steps are stored in your workspace.",
  },
} as const;

export type MatchProgressStage = keyof typeof MATCH_STAGE_COPY;

const STAGE_ORDER = ["resume", "compare", "save"] as const;

export function MatchProgress({ stage }: { stage: MatchProgressStage | null }) {
  const current = stage ?? "resume";
  const currentIndex = STAGE_ORDER.indexOf(current);

  return (
    <section
      className="match-progress"
      data-step={String(currentIndex + 1)}
      aria-live="polite"
      aria-busy="true"
    >
      <header className="match-progress-head">
        <span className="match-progress-mark">
          <Spinner xstyle={styles.spinner} aria-hidden="true" />
        </span>
        <div>
          <strong>Comparing this opening</strong>
          <p>{MATCH_STAGE_COPY[current].detail}</p>
        </div>
      </header>
      <div className="match-progress-rail" aria-hidden="true">
        <span />
      </div>
      <ol className="match-progress-steps">
        {STAGE_ORDER.map((item, index) => {
          const state =
            index < currentIndex ? "done" : index === currentIndex ? "current" : "next";
          return (
            <li key={item} data-state={state}>
              <span className="match-progress-index">
                {state === "done" ? <Check aria-hidden="true" /> : index + 1}
              </span>
              <span>
                <strong>{MATCH_STAGE_COPY[item].title}</strong>
                <small>
                  {state === "done" ? "Done" : state === "current" ? "Now" : "Next"}
                </small>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
