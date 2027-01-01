"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useEveAgent, type EveMessage } from "eve/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PROMPTS = [
  {
    id: "improve",
    label: "What must I improve?",
    message: "What must I improve on this resume for this opening? Rank the changes and give exact resume edits.",
  },
  {
    id: "keywords",
    label: "Which keywords still matter?",
    message: "Which missing keywords still matter, and which should I add only if the resume can prove them?",
  },
  {
    id: "keep",
    label: "What should I keep?",
    message: "What already fits this opening, and what should I keep on the resume?",
  },
] as const;

type EveCoachProps = {
  analysisId?: string;
  page: "dashboard" | "resume" | "analysis";
  hasResume: boolean;
  hasAnalysis: boolean;
};

const styles = stylex.create({
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
  btnH10: {
    height: "2.5rem",
  },
});

function messageText(message: EveMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

function runningLabel(messages: readonly EveMessage[]) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role !== "assistant") continue;
    for (let partIndex = message.parts.length - 1; partIndex >= 0; partIndex -= 1) {
      const part = message.parts[partIndex];
      if (part.type !== "tool") continue;
      if (part.state === "running" || part.state === "requested" || part.state === "streaming") {
        return part.label || part.name || "Reading your workspace";
      }
    }
  }
  return "";
}

export function EveCoach({ analysisId, page, hasResume, hasAnalysis }: EveCoachProps) {
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const agent = useEveAgent({
    prepareSend: (input) => ({
      ...input,
      clientContext: {
        page,
        analysisId: analysisId ?? null,
        hasResume,
        hasAnalysis,
      },
    }),
  });

  const busy = agent.status === "busy" || agent.status === "resuming";
  const activity = runningLabel(agent.messages);
  const canAsk = hasResume || hasAnalysis;

  useEffect(() => {
    const node = listRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [agent.messages, activity]);

  async function ask(message: string) {
    const text = message.trim();
    if (!text || busy || !canAsk) return;
    setDraft("");
    await agent.send(text);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft);
  }

  return (
    <section className="eve-coach" data-tour="eve-coach" aria-labelledby="eve-coach-title">
      <header className="eve-coach-head">
        <div>
          <p className="eve-coach-kicker">Coach</p>
          <h2 id="eve-coach-title">What to improve</h2>
          <p>
            {hasAnalysis
              ? "The coach reads this opening, the saved gaps, and your resume, then names the edits that matter."
              : hasResume
                ? "The coach reads your resume first. Save an opening when you want a fit-specific plan."
                : "Save a PDF or pasted resume before the coach can say what to improve."}
          </p>
        </div>
        <p className="eve-coach-mark" aria-hidden="true">
          Ask
        </p>
      </header>

      <div className="eve-coach-prompts">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt.id}
            type="button"
            className="eve-coach-prompt"
            disabled={busy || !canAsk}
            onClick={() => void ask(prompt.message)}
          >
            {prompt.label}
          </button>
        ))}
      </div>

      <div className="eve-coach-thread" ref={listRef} aria-live="polite">
        {agent.messages.length === 0 ? (
          <p className="eve-coach-empty">
            Ask for a ranked plan. The answer stays with this signed-in workspace.
          </p>
        ) : (
          agent.messages.map((message) => {
            const text = messageText(message);
            if (!text) return null;
            return (
              <article
                key={message.id}
                className={message.role === "user" ? "eve-coach-user" : "eve-coach-reply"}
              >
                <p className="eve-coach-role">{message.role === "user" ? "You" : "Coach"}</p>
                <p>{text}</p>
              </article>
            );
          })
        )}
        {activity ? (
          <p className="eve-coach-activity" role="status">
            <span className="eve-coach-spinner" aria-hidden="true" />
            {activity}
          </p>
        ) : null}
        {agent.error ? (
          <p className="eve-coach-error" role="alert">
            The coach could not finish that answer. Try again in a moment.
          </p>
        ) : null}
      </div>

      <form className="eve-coach-form" onSubmit={onSubmit}>
        <label {...stylex.props(styles.srOnly)} htmlFor={`eve-coach-${page}`}>
          Ask what to improve
        </label>
        <Input
          id={`eve-coach-${page}`}
          value={draft}
          disabled={busy || !canAsk}
          placeholder={canAsk ? "Ask what this resume still needs" : "Save a resume to start"}
          onChange={(event) => setDraft(event.target.value)}
        />
        {busy ? (
          <Button type="button" variant="outline" xstyle={styles.btnH10} onClick={() => void agent.cancel()}>
            Stop
          </Button>
        ) : (
          <Button type="submit" xstyle={styles.btnH10} disabled={!canAsk || draft.trim().length === 0}>
            Ask
          </Button>
        )}
      </form>
    </section>
  );
}
