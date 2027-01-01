"use client";

import * as stylex from "@stylexjs/stylex";
import { Check } from "@/components/icons";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  spinner: {
    width: "1rem",
    height: "1rem",
    color: color.primary,
  },
});

export type MatchProgressStage = "resume" | "compare" | "save";

const STAGE_ORDER = ["resume", "compare", "save"] as const;

export function MatchProgress({ stage }: { stage: MatchProgressStage | null }) {
  const { dict } = useI18n();
  const current = stage ?? "resume";
  const currentIndex = STAGE_ORDER.indexOf(current);
  const copy = {
    resume: { title: dict.match.reading, detail: dict.match.readingDetail },
    compare: { title: dict.match.comparingStage, detail: dict.match.comparingDetail },
    save: { title: dict.match.saving, detail: dict.match.savingDetail },
  };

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
          <strong>{dict.match.comparingOpening}</strong>
          <p>{copy[current].detail}</p>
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
                <strong>{copy[item].title}</strong>
                <small>
                  {state === "done" ? dict.match.done : state === "current" ? dict.match.now : dict.match.next}
                </small>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
